<?php

namespace App\Http\Controllers\Web;

use App\Enums\AuthProvider;
use App\Exceptions\IamSignInException;
use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\IamAuthService;
use App\Services\UmisAuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class AuthController extends Controller
{
    public function __construct(
        private readonly IamAuthService $iam,
        private readonly UmisAuthService $umis,
    ) {}

    /**
     * Render the login page. Under UMIS (when its portal URL is set), guests
     * are still handed off to the ZCMC Portal unless reporting a failed sign-in
     * or visiting `/login?admin`. Under IAM and `local`, the split login page
     * renders directly with both the credential form and IAM sign-in option.
     */
    public function showLogin(Request $request): Response|SymfonyResponse
    {
        if (Auth::check()) {
            return redirect()->intended('/');
        }

        $provider = AuthProvider::current();
        $authError = session('auth_error');
        $admin = $request->has('admin') || $provider === AuthProvider::Local;

        if ($authError === null && ! $admin && $provider === AuthProvider::Umis) {
            $portal = config('services.umis.portal_url');

            if (is_string($portal) && $portal !== '') {
                // Another origin: Inertia::location makes an Inertia visit leave
                // for real instead of an XHR dying on CORS.
                return Inertia::location($portal);
            }
        }

        return Inertia::render('Auth/Login', [
            'authError' => $authError,
            'adminLogin' => $admin,
        ]);
    }

    /**
     * Authenticate by password: the local super admin, anyone under the `local`
     * provider (User::canSignInWithPassword), or via IAM's OAuth2 password grant
     * when `AUTH_PROVIDER=iam`.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $user = $request->resolveUser();
        $field = $request->credentialField();
        $password = (string) $request->validated('password');
        $remember = $request->boolean('remember');

        if (
            $user
            && $user->canSignInWithPassword()
            && Hash::check($password, (string) $user->password)
        ) {
            if (! $user->is_active) {
                throw ValidationException::withMessages([
                    $field => 'This account is inactive. Please contact your administrator.',
                ]);
            }

            Auth::login($user, $remember);
            $request->session()->regenerate();

            return UserResource::make($user->load('roles'))->response();
        }

        if (AuthProvider::current() === AuthProvider::Iam) {
            try {
                $iamUser = $this->iam->signInWithPassword(
                    $request,
                    $request->identifier(),
                    $password,
                    $remember,
                );

                return UserResource::make($iamUser->load('roles'))->response();
            } catch (IamSignInException $e) {
                throw ValidationException::withMessages([
                    $field => $e->getMessage(),
                ]);
            }
        }

        throw ValidationException::withMessages([
            $field => 'These credentials do not match our records.',
        ]);
    }

    /**
     * Log out the session. `redirect` is where the browser goes next: the ZCMC
     * Portal for a session that came from UMIS, or the IAM logout URL when the
     * IAM session should end too. The client must navigate to it for real, since
     * an XHR cannot follow a redirect across origins. Any other session just ends
     * here (`redirect` is null).
     */
    public function logout(Request $request): JsonResponse
    {
        $redirect = $this->umis->cameFromUmis($request)
            ? $this->umis->signOut($request)
            : $this->iam->signOut($request);

        return response()->json(['redirect' => $redirect]);
    }
}
