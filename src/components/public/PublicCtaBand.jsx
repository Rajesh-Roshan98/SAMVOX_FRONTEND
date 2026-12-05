import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "@/features/landing/components/Reveal";

/**
 * Tailored call-to-action band for the bottom of public pages.
 */
export function PublicCtaBand({
  title,
  description,
  primaryAction,
  secondaryAction,
}) {
  return (
    <section className="py-14 sm:py-16 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
      <div className="max-w-5xl 2xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {title}
              </h2>
              {description && (
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {secondaryAction && (
                <Link
                  to={secondaryAction.to}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-app)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                >
                  <span>{secondaryAction.label}</span>
                </Link>
              )}
              {primaryAction && (
                <Link
                  to={primaryAction.to}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                >
                  <span>{primaryAction.label}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default PublicCtaBand;
