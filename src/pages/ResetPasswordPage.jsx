import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";

export function ResetPasswordPage() {
  return (
    <div className="w-full space-y-5">
      <div className="text-center space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Update Password
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Enter your 6-digit recovery OTP and new password
        </p>
      </div>

      <ResetPasswordForm />
    </div>
  );
}

export default ResetPasswordPage;