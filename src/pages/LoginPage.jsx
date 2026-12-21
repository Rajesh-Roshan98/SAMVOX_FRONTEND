import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Mail, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants/routes";
import { API_BASE_URL, API_ENDPOINTS } from "@/constants/apiConstants";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { Button } from "@/components/common/Button";
import usePageMeta from "@/hooks/usePageMeta";

function GoogleLogo({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function GithubLogo({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
      />
    </svg>
  );
}

/**
 * LoginPage
 * Two-stage authentication card:
 * Stage 1: Differentiated heading + segmented pill tabs + primary Email CTA + OAuth buttons.
 * Stage 2: Dedicated Email Login or Registration form with smooth transition and Back button.
 */
export function LoginPage({ initialMode = "login" }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMfaToken = searchParams.get("mfaToken");
  const initialMfaEmail = searchParams.get("email") || "";

  const [prevInitialMode, setPrevInitialMode] = useState(initialMode);
  const [mode, setMode] = useState(initialMfaToken ? "login" : initialMode);
  const [showEmailForm, setShowEmailForm] = useState(Boolean(initialMfaToken));
  const [redirectingProvider, setRedirectingProvider] = useState(null);
  const [oauthTwoFactorChallenge, setOauthTwoFactorChallenge] = useState(
    initialMfaToken ? { mfaToken: initialMfaToken, email: initialMfaEmail } : null
  );
  const isRegister = mode === "register";

  usePageMeta({
    title: isRegister ? "Create Account" : "Sign In",
  });

  if (prevInitialMode !== initialMode) {
    setPrevInitialMode(initialMode);
    setMode(initialMode);
    setShowEmailForm(false);
  }

  useEffect(() => {
    const oauthError = searchParams.get("oauth_error");
    const mfaToken = searchParams.get("mfaToken");
    if (oauthError) {
      const OAUTH_ERROR_KEY_MAP = {
        access_denied: "toast.errors.oauthAccessDenied",
        account_suspended: "toast.errors.accountSuspended",
        email_conflict: "toast.errors.oauthEmailConflict",
        oauth_disabled: "toast.errors.oauthDisabled",
      };
      const normalizedKey = oauthError.trim().toLowerCase();
      toast.error(t("toast.titles.oauthFailed"), {
        description: t(
          OAUTH_ERROR_KEY_MAP[normalizedKey] || "toast.errors.oauthFailed"
        ),
      });
      setSearchParams({}, { replace: true });
    } else if (mfaToken) {
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, t]);

  const handleOAuthRedirect = (provider) => {
    setRedirectingProvider(provider);
    const endpoint =
      provider === "github"
        ? API_ENDPOINTS.AUTH.GITHUB_START
        : API_ENDPOINTS.AUTH.GOOGLE_START;
    window.location.assign(`${API_BASE_URL}${endpoint}`);
  };

  const handleSwitchMode = (nextMode) => {
    setMode(nextMode);
    setShowEmailForm(false);
    navigate(
      nextMode === "register" ? ROUTES.AUTH.REGISTER : ROUTES.AUTH.LOGIN,
      { replace: true }
    );
  };

  return (
    <div key={`${mode}-${showEmailForm ? "email" : "picker"}`} className="w-full space-y-4 animate-samvox-fade-up">
      {!showEmailForm ? (
        /* ================= STAGE 1: METHOD PICKER ================= */
        <>
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {isRegister ? t("auth.register.title") : t("auth.login.title")}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              {isRegister ? t("auth.register.subtitle") : t("auth.login.subtitle")}
            </p>
          </div>

          {/* Segmented Pill Tab Bar (Sign In | Create Account) */}
          <div
            role="tablist"
            className="grid grid-cols-2 p-1 rounded-xl bg-slate-100"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              onClick={() => handleSwitchMode("login")}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                !isRegister
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t("auth.login.submit")}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              onClick={() => handleSwitchMode("register")}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                isRegister
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t("auth.register.submit")}
            </button>
          </div>

          {/* Primary Email CTA */}
          <div className="pt-1">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setShowEmailForm(true)}
              className="w-full justify-center gap-2.5 rounded-full shadow-sm focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>
                {isRegister
                  ? t("auth.methods.registerEmail")
                  : t("auth.methods.loginEmail")}
              </span>
            </Button>
          </div>

          {/* Subtle Divider */}
          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-[var(--border-subtle)]" />
            <span className="shrink-0 mx-3 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              {t("auth.oauth.orContinueWith")}
            </span>
            <div className="flex-grow border-t border-[var(--border-subtle)]" />
          </div>

          {/* Secondary OAuth Provider Buttons */}
          <div className="space-y-2.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              isLoading={redirectingProvider === "google"}
              onClick={() => handleOAuthRedirect("google")}
              className="w-full justify-center gap-2.5 rounded-full focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2"
            >
              <GoogleLogo className="w-4 h-4 shrink-0" />
              <span>
                {isRegister
                  ? t("auth.methods.registerGoogle")
                  : t("auth.methods.loginGoogle")}
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="md"
              isLoading={redirectingProvider === "github"}
              onClick={() => handleOAuthRedirect("github")}
              className="w-full justify-center gap-2.5 rounded-full focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2"
            >
              <GithubLogo className="w-4 h-4 shrink-0" />
              <span>
                {isRegister
                  ? t("auth.methods.registerGithub")
                  : t("auth.methods.loginGithub")}
              </span>
            </Button>
          </div>
        </>
      ) : (
        /* ================= STAGE 2: EMAIL FORM + BACK BUTTON ================= */
        <>
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {isRegister
                ? t("auth.methods.registerEmailTitle")
                : t("auth.login.submit")}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              {isRegister ? t("auth.register.subtitle") : t("auth.login.subtitle")}
            </p>
          </div>

          {isRegister ? (
            <RegisterForm />
          ) : (
            <LoginForm initialTwoFactorChallenge={oauthTwoFactorChallenge} />
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                setShowEmailForm(false);
                setOauthTwoFactorChallenge(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("common.back")}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default LoginPage;
