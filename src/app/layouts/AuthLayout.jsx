import { useState, useEffect } from "react";
import { Link, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Globe, MessageSquare, Users, ShieldCheck } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { LogoMark } from "@/components/common/Logo";
import { LANGUAGE_METADATA, SUPPORTED_UI_LANGUAGES } from "@/i18n";
import chatWallpaperDark from "@/assets/images/chat-wallpaper-dark.svg";
import voiceWaveformAnim from "@/assets/animations/voice-waveform.svg";
import typingWaveAnim from "@/assets/animations/typing-wave.svg";

/**
 * AuthLayout
 * Full-width top navbar + responsive split-screen shell for public authentication flows
 * (/login, /register, /forgot-password, /verify-email).
 */
export function AuthLayout() {
  const { t, i18n } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLanguageChange = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  const highlights = [
    {
      icon: MessageSquare,
      text: t("auth.layout.highlightRealtime"),
    },
    {
      icon: Users,
      text: t("auth.layout.highlightGroups"),
    },
    {
      icon: ShieldCheck,
      text: t("auth.layout.highlightSecurity"),
    },
  ];

  const renderLanguageSwitcher = (id) => (
    <div className="inline-flex items-center gap-2">
      <Globe className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
      <label htmlFor={id} className="sr-only">
        {t("publicNav.languageLabel")}
      </label>
      <select
        id={id}
        value={i18n.resolvedLanguage || i18n.language || "en"}
        onChange={handleLanguageChange}
        className="h-8 px-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
      >
        {SUPPORTED_UI_LANGUAGES.map((code) => (
          <option key={code} value={code}>
            {LANGUAGE_METADATA[code]?.nativeName ||
              LANGUAGE_METADATA[code]?.nativeLabel ||
              code.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="min-h-dvh overflow-x-hidden flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-200">
      {/* SCROLL-ADAPTIVE TRANSPARENT NAVBAR */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 h-14 w-full px-4 sm:px-6 flex items-center justify-between transition-all duration-300 ${
          isScrolled
            ? "bg-[var(--bg-surface)]/85 backdrop-blur-md border-b border-[var(--border-subtle)] shadow-xs"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <Link
          to={ROUTES.HOME}
          className={`inline-flex items-center gap-2 text-xs font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-md px-2 py-1 ${
            isScrolled
              ? "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:text-slate-200 lg:hover:text-white lg:hover:bg-white/10"
          }`}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t("auth.layout.backToHome")}</span>
        </Link>

        {renderLanguageSwitcher("auth-language-select")}
      </header>

      {/* SPLIT-SCREEN AUTH LAYOUT */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-dvh">
        {/* Left Brand Showcase Panel (Desktop lg+) */}
        <section className="hidden lg:flex lg:col-span-6 relative overflow-hidden flex-col justify-between pt-16 pb-6 xl:pt-20 xl:pb-10 px-10 xl:px-14 bg-gradient-to-br from-[#0b1220] via-[#0f3f46] to-[#0f172a] text-white">
          {/* Subtle existing chat wallpaper pattern */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.07] pointer-events-none"
            style={{
              backgroundImage: `url(${chatWallpaperDark})`,
              backgroundRepeat: "repeat",
              backgroundSize: "300px 300px",
            }}
          />

          {/* Static ambient radial glow accents behind content */}
          <div
            aria-hidden="true"
            className="absolute -top-28 -left-24 z-0 w-96 h-96 rounded-full bg-teal-400/18 blur-3xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-28 -right-24 z-0 w-96 h-96 rounded-full bg-indigo-400/16 blur-3xl pointer-events-none"
          />

          {/* Brand wordmark */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="p-1.5 rounded-xl bg-white/10 ring-1 ring-white/15 backdrop-blur-sm">
              <LogoMark size={32} />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight block leading-none">
                SAMVOX
              </span>
              <span className="text-[11px] text-teal-200/80 font-medium">
                {t("auth.layout.brandTagline")}
              </span>
            </div>
          </div>

          {/* Center storytelling copy + highlights */}
          <div className="relative z-10 max-w-md space-y-4 xl:space-y-6 my-auto py-4 xl:py-8">
            <div className="space-y-2 xl:space-y-3">
              <h2 className="text-2xl xl:text-4xl font-extrabold tracking-tight leading-[1.12] text-white">
                {t("auth.layout.panelTitle")}
              </h2>
              <p className="text-xs xl:text-sm text-slate-300 leading-relaxed">
                {t("auth.layout.panelSubtitle")}
              </p>
            </div>

            <ul className="space-y-2.5 xl:space-y-3">
              {highlights.map(({ icon: Icon, text }, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-3 text-xs xl:text-sm text-slate-200"
                >
                  <span className="w-7 h-7 xl:w-8 xl:h-8 rounded-lg bg-white/10 ring-1 ring-white/15 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-teal-300" />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>

            {/* Compact floating real-time preview card reusing existing SVGs */}
            <div className="pt-1 xl:pt-2">
              <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-3.5 xl:p-4 shadow-xl space-y-2.5 xl:space-y-3 animate-samvox-float">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold text-white">
                      {t("auth.layout.previewChannel")}
                    </span>
                  </div>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-teal-400/20 text-teal-200">
                    {t("auth.layout.previewLive")}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-950/40 px-3 py-2 flex items-center gap-3">
                  <img
                    src={voiceWaveformAnim}
                    alt=""
                    className="h-6 w-28 object-contain opacity-90"
                  />
                  <span className="text-[11px] text-slate-300 ml-auto">
                    0:14
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-200/90">
                  <img
                    src={typingWaveAnim}
                    alt=""
                    className="h-3.5 w-8 object-contain"
                  />
                  <span>{t("auth.layout.previewTyping")}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-xs text-slate-400">
            {t("auth.layout.footer")}
          </div>
        </section>

        {/* Right Authentication Form Panel */}
        <section className="relative lg:col-span-6 flex items-center justify-center pt-20 pb-8 px-4 sm:px-8 lg:p-12 overflow-hidden">
          {/* Subtle ambient radial glow on light/dark canvas */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,rgba(15,118,110,0.09),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(79,70,229,0.07),transparent_55%)]"
          />

          <div className="relative z-10 w-full max-w-[420px]">
            <div className="p-6 sm:p-7 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-xs shadow-lg shadow-slate-900/5 animate-samvox-fade-up">
              <div className="flex justify-center mb-4 lg:hidden">
                <Link
                  to={ROUTES.HOME}
                  aria-label={t("nav.homeAriaLabel")}
                  className="inline-flex items-center justify-center p-2.5 rounded-2xl bg-teal-50 border border-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] transition-transform hover:scale-105"
                >
                  <LogoMark size={38} />
                </Link>
              </div>
              <Outlet />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AuthLayout;
