import { LoginForm } from "@/features/auth/components/LoginForm";
import { AuthBanner } from "@/features/auth/components/AuthBanner";

/**
 * LoginPage
 * Public authentication view rendering the hardware security banner
 * and credential login form within AuthLayout.
 */
export function LoginPage() {
  return (
    <div className="w-full space-y-5">
      {/* ================= HEADER ================= */}
      <div className="text-center space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Welcome back
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Enter your credentials to access your workspace
        </p>
      </div>

      {/* ================= HARDWARE SECURITY BANNER ================= */}
      <AuthBanner
        variant="info"
        title="Hardware Bound Session"
        description="Your device UUID is registered to prevent concurrent credential hijacking."
      />

      {/* ================= ACTIVE LOGIN FORM ================= */}
      <LoginForm />
    </div>
  );
}

export default LoginPage;