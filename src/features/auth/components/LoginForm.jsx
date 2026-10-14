import { useState } from "react";
import { Link } from "react-router-dom";
import { User, Lock } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "../hooks/useAuth";
import { Input } from "@/components/common/Input";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/common/Button";

export function LoginForm() {
  const { login, isLoggingIn } = useAuth();
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};
    if (!formData.identifier.trim()) {
      errors.identifier = "Email or username is required";
    }
    if (!formData.password) {
      errors.password = "Password is required";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await login(formData);
    } catch (err) {
      if (err?.code === "AUTH_007" || err?.code === "AUTH_008" || err?.code === "AUTH_004") {
        setFieldErrors({ identifier: err.message });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input
        label="Account Identifier"
        name="identifier"
        type="text"
        placeholder="username or user@domain.com"
        autoComplete="username"
        value={formData.identifier}
        onChange={handleChange}
        error={fieldErrors.identifier}
        leftIcon={<User className="w-4 h-4" />}
        required
      />

      <div className="space-y-1.5">
        <PasswordInput
          label="Password"
          name="password"
          placeholder="••••••••"
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          error={fieldErrors.password}
          leftIcon={<Lock className="w-4 h-4" />}
          required
        />
        <div className="flex justify-end">
          <Link
            to={ROUTES.AUTH.FORGOT_PASSWORD}
            className="text-[11px] font-medium text-[var(--brand-primary)] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="md"
        isLoading={isLoggingIn}
        className="w-full mt-2"
      >
        Sign In to Workspace
      </Button>

      <p className="text-center text-xs text-[var(--text-muted)] pt-2">
        Don&apos;t have an account?{" "}
        <Link
          to={ROUTES.AUTH.REGISTER}
          className="font-semibold text-[var(--brand-primary)] hover:underline"
        >
          Create account
        </Link>
      </p>
    </form>
  );
}

export default LoginForm;