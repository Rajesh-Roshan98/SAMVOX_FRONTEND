import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { AuthBanner } from "@/features/auth/components/AuthBanner";

export function RegisterPage() {
  return (
    <div className="w-full space-y-5">
      <div className="text-center space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Create an account
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Join SAMVOX for secure real-time messaging
        </p>
      </div>

      <AuthBanner
        variant="info"
        title="Zero Telemetry Identity"
        description="We collect no cross-site advertising metrics or third-party cookies."
      />

      <RegisterForm />
    </div>
  );
}

export default RegisterPage;