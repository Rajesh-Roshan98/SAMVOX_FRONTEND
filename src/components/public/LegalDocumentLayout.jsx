import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FileText, Info, ArrowRight } from "lucide-react";
import PublicPageHero from "./PublicPageHero";
import PublicSection from "./PublicSection";
import { ROUTES } from "@/constants/routes";

/**
 * Reading-focused layout for legal and policy pages.
 * Provides a sticky table of contents on desktop, optional at-a-glance highlights,
 * section anchors, and a clear legal-review notice.
 */
export function LegalDocumentLayout({
  eyebrow,
  eyebrowIcon = FileText,
  badgeTone = "primary",
  title,
  subtitle,
  lastUpdated,
  reviewNotice,
  highlights = [],
  crossLink = null,
  breadcrumbs,
  sections = [],
}) {
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState(sections[0]?.id || "");

  useEffect(() => {
    if (!sections.length || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target?.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 }
    );

    sections.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  return (
    <div>
      <PublicPageHero
        breadcrumbs={breadcrumbs}
        eyebrow={eyebrow}
        eyebrowIcon={eyebrowIcon}
        badgeTone={badgeTone}
        title={title}
        subtitle={subtitle}
        actions={
          lastUpdated ? (
            <span className="text-xs font-mono text-[var(--text-muted)] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)]">
              {t("publicCommon.lastUpdated")}: {lastUpdated}
            </span>
          ) : null
        }
      />

      <PublicSection surface="app" bordered>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sticky Table of Contents */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="lg:sticky lg:top-24 space-y-4">
              <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-3">
                  {t("publicCommon.tableOfContents")}
                </h2>
                <nav aria-label={t("publicCommon.tableOfContents")}>
                  <ul className="space-y-1.5 text-sm">
                    {sections.map((sec, index) => {
                      const isActive = activeId === sec.id;
                      return (
                        <li key={sec.id}>
                          <a
                            href={`#${sec.id}`}
                            onClick={() => setActiveId(sec.id)}
                            className={`block px-2.5 py-1.5 rounded-lg transition-colors ${
                              isActive
                                ? "bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] font-medium"
                                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
                            }`}
                          >
                            {index + 1}. {sec.title}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            </div>
          </aside>

          {/* Main Reading Content */}
          <div className="lg:col-span-8 xl:col-span-9 max-w-3xl space-y-8">
            {highlights.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-1"
                  >
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                      {item.label}
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-primary)] font-medium leading-snug">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {reviewNotice && (
              <div
                role="note"
                className="flex items-start gap-3 p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-sm text-[var(--text-secondary)]"
              >
                <Info className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">{reviewNotice}</p>
              </div>
            )}

            <div className="space-y-10">
              {sections.map((sec, index) => (
                <section
                  key={sec.id}
                  id={sec.id}
                  className="scroll-mt-24 pb-8 border-b border-[var(--border-subtle)] last:border-b-0 space-y-3"
                >
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                    {index + 1}. {sec.title}
                  </h2>
                  <div className="space-y-3 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    {sec.content}
                  </div>
                </section>
              ))}
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4 text-sm text-[var(--text-secondary)]">
              <Link
                to={ROUTES.HELP}
                className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                {t("publicCommon.contactSupportLink")}
              </Link>
              {crossLink && (
                <Link
                  to={crossLink.to}
                  className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  <span>{crossLink.label}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </PublicSection>
    </div>
  );
}

export default LegalDocumentLayout;
