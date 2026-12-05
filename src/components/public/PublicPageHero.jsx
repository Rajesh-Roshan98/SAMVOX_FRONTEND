import { Link } from "react-router-dom";
import Breadcrumbs from "@/components/common/Breadcrumbs";
import Reveal from "@/features/landing/components/Reveal";

/**
 * Shared restrained hero header for dedicated public pages.
 * Supports centered or split (two-column with visual) layouts.
 */
export function PublicPageHero({
  breadcrumbs = [],
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  subtitle,
  actions = null,
  visual = null,
  align = "left",
  badgeTone = "primary",
}) {
  const badgeClasses =
    badgeTone === "accent"
      ? "bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)]"
      : "bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]";

  const isCentered = align === "center" && !visual;

  return (
    <section className="pt-10 sm:pt-14 pb-12 sm:pb-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {breadcrumbs.length > 0 && (
          <div className={`mb-6 ${isCentered ? "flex justify-center" : ""}`}>
            <Breadcrumbs items={breadcrumbs} />
          </div>
        )}

        <div
          className={
            visual
              ? "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
              : isCentered
              ? "max-w-3xl mx-auto text-center"
              : "max-w-3xl"
          }
        >
          <Reveal className={`${visual ? "lg:col-span-7" : ""} space-y-4`}>
            {eyebrow && (
              <div
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider ${badgeClasses}`}
              >
                {EyebrowIcon && <EyebrowIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                <span>{eyebrow}</span>
              </div>
            )}

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.12] break-words">
              {title}
            </h1>

            {subtitle && (
              <p
                className={`text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed ${
                  isCentered ? "max-w-2xl mx-auto" : "max-w-2xl"
                }`}
              >
                {subtitle}
              </p>
            )}

            {actions && (
              <div
                className={`flex flex-wrap items-center gap-3 pt-2 ${
                  isCentered ? "justify-center" : ""
                }`}
              >
                {actions}
              </div>
            )}
          </Reveal>

          {visual && (
            <Reveal delay={100} className="lg:col-span-5">
              {visual}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Helper link button for PublicPageHero actions.
 */
export function HeroActionLink({ to, children, variant = "primary" }) {
  const base =
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]";
  const styles =
    variant === "primary"
      ? "bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] shadow-xs"
      : "border border-[var(--border-default)] bg-[var(--bg-app)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]";

  return (
    <Link to={to} className={`${base} ${styles}`}>
      {children}
    </Link>
  );
}

export default PublicPageHero;
