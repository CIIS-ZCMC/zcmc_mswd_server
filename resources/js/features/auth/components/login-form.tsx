import React, { useState } from "react"
import { router } from "@inertiajs/react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { AlertCircle, ShieldCheck } from "lucide-react"
import { useAuth } from "../hooks/use-auth"

interface LoginFormProps {
  /** Why the last sign-in through the provider (IAM or UMIS) failed. */
  authError?: string | null
  /** Preserved for Inertia prop compatibility. */
  adminLogin?: boolean
}

export const LoginForm: React.FC<LoginFormProps> = ({ authError = null }) => {
  const { login, isLoggingIn, loginError, authProvider, portalUrl } = useAuth()
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [remember, setRemember] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = identifier.trim()
    if (!trimmed) return

    try {
      await login({ login: trimmed, password, remember })
      router.visit("/")
    } catch {
      // loginError captured in state
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {authError && (
        <Alert variant="destructive" className="px-3 py-2.5">
          <AlertCircle className="size-4" />
          <AlertTitle className="text-sm">Sign-in failed</AlertTitle>
          <AlertDescription className="text-sm">{authError}</AlertDescription>
        </Alert>
      )}

      {loginError && (
        <Alert variant="destructive" className="px-3 py-2.5">
          <AlertCircle className="size-4" />
          <AlertTitle className="text-sm">Sign-in failed</AlertTitle>
          <AlertDescription className="text-sm">
            {loginError.firstValidationMessage ?? loginError.message}
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid gap-1.5">
          <Label
            htmlFor="login"
            className="text-xs font-semibold tracking-wide text-[#0c2a5b] dark:text-foreground"
          >
            Email or Employee ID
          </Label>
          <Input
            id="login"
            name="login"
            type="text"
            autoComplete="username"
            autoFocus
            required
            placeholder="email@zcmc.gov.ph or 100001"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            disabled={isLoggingIn}
            className="h-10 rounded-xl border-[#e4e9f2] bg-[#f4f7fc]/60 px-3.5 text-sm text-[#0c2a5b] placeholder:text-[#5b6678]/60 focus-visible:border-[#1f5fd6] focus-visible:ring-[#1f5fd6]/20 dark:border-border dark:bg-muted/40 dark:text-foreground"
          />
        </div>

        <div className="grid gap-1.5">
          <Label
            htmlFor="password"
            className="text-xs font-semibold tracking-wide text-[#0c2a5b] dark:text-foreground"
          >
            Password
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoggingIn}
            className="h-10 rounded-xl border-[#e4e9f2] bg-[#f4f7fc]/60 px-3.5 text-sm text-[#0c2a5b] placeholder:text-[#5b6678]/60 focus-visible:border-[#1f5fd6] focus-visible:ring-[#1f5fd6]/20 dark:border-border dark:bg-muted/40 dark:text-foreground"
          />
        </div>

        <div className="flex items-center space-x-2.5 pt-0.5">
          <Checkbox
            id="remember"
            checked={remember}
            onCheckedChange={(checked) => setRemember(Boolean(checked))}
            disabled={isLoggingIn}
          />
          <Label
            htmlFor="remember"
            className="cursor-pointer text-xs font-medium text-[#5b6678] dark:text-muted-foreground"
          >
            Remember me
          </Label>
        </div>

        <Button
          type="submit"
          className="mt-1 h-10 w-full gap-2 rounded-xl bg-[#1f5fd6] text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1950b8] dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
          disabled={isLoggingIn}
        >
          {isLoggingIn && <Spinner className="size-4" />}
          Sign in
        </Button>
      </form>

      {authProvider === "iam" && (
        <>
          <div className="relative text-center text-[11px] font-semibold tracking-wider after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-[#e4e9f2] dark:after:border-border">
            <span className="relative z-10 bg-[#f4f7fc] px-2.5 text-[#5b6678] uppercase dark:bg-background dark:text-muted-foreground">
              Or continue with
            </span>
          </div>

          {/* Plain link, not an Inertia <Link>: leaving for IAM is a real
              navigation, and an XHR would die on CORS following the redirect. */}
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href="/auth/iam/redirect" />}
            className="h-10 w-full gap-2 rounded-xl border-[#e4e9f2] bg-white text-sm font-semibold text-[#0c2a5b] transition-colors hover:border-[#1f5fd6]/40 hover:bg-[#edf3fe] hover:text-[#1f5fd6] dark:border-border dark:bg-background dark:text-foreground dark:hover:bg-muted"
          >
            <ShieldCheck className="size-4 text-[#1f5fd6] dark:text-primary" />
            Sign in with IAM
          </Button>
        </>
      )}

      {authProvider === "umis" && (
        <>
          <div className="relative text-center text-[11px] font-semibold tracking-wider after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-[#e4e9f2] dark:after:border-border">
            <span className="relative z-10 bg-[#f4f7fc] px-2.5 text-[#5b6678] uppercase dark:bg-background dark:text-muted-foreground">
              Or continue with
            </span>
          </div>

          {portalUrl ? (
            <Button
              variant="outline"
              nativeButton={false}
              render={<a href={portalUrl} />}
              className="h-10 w-full gap-2 rounded-xl border-[#e4e9f2] bg-white text-sm font-semibold text-[#0c2a5b] transition-colors hover:border-[#1f5fd6]/40 hover:bg-[#edf3fe] hover:text-[#1f5fd6] dark:border-border dark:bg-background dark:text-foreground dark:hover:bg-muted"
            >
              Sign in through the ZCMC Portal
            </Button>
          ) : (
            <div className="flex flex-col gap-1.5 text-center">
              <Button
                variant="outline"
                disabled
                className="h-10 w-full gap-2 rounded-xl text-sm font-semibold"
              >
                Sign in through the ZCMC Portal
              </Button>
              <p className="text-xs text-[#5b6678] dark:text-muted-foreground">
                The portal address is not set up yet. Open MSWD from the ZCMC
                Portal, or contact your administrator.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
