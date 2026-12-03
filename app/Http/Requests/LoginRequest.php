<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'login' => ['required_without:employee_number', 'string', 'max:255'],
            'employee_number' => ['required_without:login', 'integer'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
            'device_name' => ['sometimes', 'string', 'max:255'],
        ];
    }

    /**
     * The request field validation errors should attach to.
     */
    public function credentialField(): string
    {
        return $this->has('employee_number') && ! $this->has('login')
            ? 'employee_number'
            : 'login';
    }

    /**
     * The raw credential identifier submitted by the user (email, employee number, or employee ID).
     */
    public function identifier(): string
    {
        return $this->has('employee_number') && ! $this->has('login')
            ? (string) $this->validated('employee_number')
            : trim((string) $this->validated('login'));
    }

    /**
     * Resolve the user matching the submitted email, employee number, or employee ID.
     */
    public function resolveUser(): ?User
    {
        $identifier = $this->identifier();

        if ($identifier === '') {
            return null;
        }

        if (str_contains($identifier, '@')) {
            return User::whereRaw('LOWER(email) = ?', [mb_strtolower($identifier)])->first();
        }

        if (ctype_digit($identifier)) {
            $numeric = (int) $identifier;

            return User::where('employee_number', $numeric)
                ->orWhere('employee_id', $numeric)
                ->first();
        }

        return null;
    }
}
