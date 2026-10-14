import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export function ForgotPasswordPage() {
  return (
    <div className="w-full space-y-5">
      <div className="text-center space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Account Recovery
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Recover access using verified email dispatch
        </p>
      </div>

      <ForgotPasswordForm />
    </div>
  );
}

export default ForgotPasswordPage;