import { VerifyEmailForm } from "@/features/auth/components/VerifyEmailForm";

export function VerifyEmailPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1 text-center">
        <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
          Verify your email
        </h2>
        <p className="text-xs text-[var(--text-muted)]">
          Enter the 6-digit verification code sent to your inbox to activate your SAMVOX account.
        </p>
      </div>

      <VerifyEmailForm />
    </div>
  );
}

export default VerifyEmailPage;