import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import { ROUTES, ROUTE_BUILDERS } from "@/constants/routes";
import { HELP_ARTICLES } from "@/data/helpArticles";
import usePageMeta from "@/hooks/usePageMeta";
import PublicPageHero from "@/components/public/PublicPageHero";
import PublicSection from "@/components/public/PublicSection";

function HelpArticlePage() {
  const { slug } = useParams();
  const { t } = useTranslation();

  const article = HELP_ARTICLES.find((a) => a.slug === slug);

  const title = article
    ? t(`helpPage.articles.${article.slug}.title`)
    : t("helpPage.articleNotFoundTitle");
  const summary = article
    ? t(`helpPage.articles.${article.slug}.summary`)
    : t("helpPage.articleNotFoundDesc");

  usePageMeta({
    title,
    description: summary,
    path: article ? ROUTE_BUILDERS.helpArticle(article.slug) : ROUTES.HELP,
  });

  if (!article) {
    return (
      <PublicSection surface="app" narrow>
        <div className="p-8 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-center space-y-4">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            {t("helpPage.articleNotFoundTitle")}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {t("helpPage.articleNotFoundDesc")}
          </p>
          <Link
            to={ROUTES.HELP}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t("helpPage.backToHelp")}</span>
          </Link>
        </div>
      </PublicSection>
    );
  }

  const categoryTitle = t(`helpPage.categories.${article.category}.title`);
  const stepsRaw = t(`helpPage.articles.${article.slug}.steps`, { returnObjects: true });
  const steps = Array.isArray(stepsRaw) ? stepsRaw : [];
  const note = t(`helpPage.articles.${article.slug}.note`, { defaultValue: "" });

  const relatedArticles = (article.related || [])
    .map((relSlug) => HELP_ARTICLES.find((a) => a.slug === relSlug))
    .filter(Boolean);

  return (
    <div>
      <PublicPageHero
        breadcrumbs={[
          { label: t("publicCommon.home"), to: ROUTES.LANDING },
          { label: t("helpPage.breadcrumb"), to: ROUTES.HELP },
          { label: categoryTitle },
          { label: title },
        ]}
        eyebrow={categoryTitle}
        title={title}
        subtitle={summary}
      />

      <PublicSection surface="app" narrow>
        <div className="space-y-8">
          {/* Steps */}
          <div className="p-6 sm:p-8 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-5">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {t("helpPage.stepsHeading")}
            </h2>
            <ol className="space-y-4">
              {steps.map((stepText, idx) => (
                <li key={idx} className="flex items-start gap-3.5">
                  <span className="w-6 h-6 rounded-full bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    {stepText}
                  </span>
                </li>
              ))}
            </ol>

            {note && (
              <div className="mt-4 p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] flex items-start gap-3">
                <Info className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {note}
                </p>
              </div>
            )}
          </div>

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {t("helpPage.relatedArticles")}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={ROUTE_BUILDERS.helpArticle(rel.slug)}
                    className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]/50 transition-colors flex items-center justify-between gap-2 text-sm font-medium text-[var(--text-primary)]"
                  >
                    <span>{t(`helpPage.articles.${rel.slug}.title`)}</span>
                    <ArrowRight className="w-4 h-4 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <Link
              to={ROUTES.HELP}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t("helpPage.backToHelp")}</span>
            </Link>
            <Link
              to={ROUTES.FEATURES}
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {t("helpPage.stillNeedHelp")}
            </Link>
          </div>
        </div>
      </PublicSection>
    </div>
  );
}

export default HelpArticlePage;
