import AuthSplitLayout from "@/layouts/auth/auth-split-layout"
import { LoginForm } from "@/features/auth/components/login-form"

interface LoginPageProps {
  authError?: string | null
  adminLogin?: boolean
}

export default function LoginPage({
  authError = null,
  adminLogin = false,
}: LoginPageProps) {
  return (
    <AuthSplitLayout
      title="Sign in to your account"
      description="Enter your email or employee ID and password below to sign in"
    >
      <LoginForm authError={authError} adminLogin={adminLogin} />
    </AuthSplitLayout>
  )
}
