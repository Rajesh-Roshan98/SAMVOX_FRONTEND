import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BookOpen, Search, ArrowRight, X } from "lucide-react";
import { ROUTES, ROUTE_BUILDERS } from "@/constants/routes";
import { HELP_CATEGORIES, HELP_ARTICLES } from "@/data/helpArticles";
import usePageMeta from "@/hooks/usePageMeta";
import PublicPageHero from "@/components/public/PublicPageHero";
import PublicSection from "@/components/public/PublicSection";
import PublicCtaBand from "@/components/public/PublicCtaBand";

function HelpCenterPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  usePageMeta({
    title: t("helpPage.meta.title"),
    description: t("helpPage.meta.description"),
    path: ROUTES.HELP,
  });

  const hydratedArticles = useMemo(() => {
    return HELP_ARTICLES.map((art) => {
      const title = t(`helpPage.articles.${art.slug}.title`);
      const summary = t(`helpPage.articles.${art.slug}.summary`);
      const categoryLabel = t(`helpPage.categories.${art.category}.title`);
      const steps = t(`helpPage.articles.${art.slug}.steps`, { returnObjects: true });
      const stepsText = Array.isArray(steps) ? steps.join(" ") : "";
      return {
        ...art,
        title,
        summary,
        categoryLabel,
        searchable: `${title} ${summary} ${categoryLabel} ${stepsText}`.toLowerCase(),
      };
    });
  }, [t]);

  const filteredArticles = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return hydratedArticles.filter((art) => {
      const matchesCategory =
        selectedCategory === "all" || art.category === selectedCategory;
      const matchesQuery = !normalized || art.searchable.includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [hydratedArticles, query, selectedCategory]);

  const isFiltering = query.trim().length > 0 || selectedCategory !== "all";

  return (
    <div>
      <PublicPageHero
        breadcrumbs={[
          { label: t("publicCommon.home"), to: ROUTES.LANDING },
          { label: t("helpPage.breadcrumb") },
        ]}
        eyebrow={t("helpPage.hero.eyebrow")}
        eyebrowIcon={BookOpen}
        title={t("helpPage.hero.title")}
        subtitle={t("helpPage.hero.subtitle")}
        align="center"
        actions={
          <div className="w-full max-w-xl mx-auto mt-2">
            <label htmlFor="help-search-input" className="sr-only">
              {t("helpPage.searchPlaceholder")}
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="help-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("helpPage.searchPlaceholder")}
                className="w-full h-11 pl-10 pr-10 rounded-xl border border-[var(--border-default)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t("helpPage.clearSearch")}
                  className="absolute right-3 p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        }
      />

      {/* Category Filter Pills */}
      <PublicSection surface="app">
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <button
            type="button"
            aria-pressed={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "border-[var(--brand-primary)] bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {t("helpPage.allCategories")}
          </button>
          {HELP_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {t(`helpPage.categories.${cat.id}.title`)}
              </button>
            );
          })}
        </div>

        {/* Search Results or Category Grid */}
        {isFiltering ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {t("helpPage.resultsCount", { count: filteredArticles.length })}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("all");
                }}
                className="text-xs font-medium text-[var(--brand-primary)] hover:underline cursor-pointer"
              >
                {t("helpPage.resetFilters")}
              </button>
            </div>

            {filteredArticles.length === 0 ? (
              <div className="p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-center space-y-2">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {t("helpPage.noResultsTitle")}
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                  {t("helpPage.noResultsDesc")}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredArticles.map((art) => (
                  <Link
                    key={art.slug}
                    to={ROUTE_BUILDERS.helpArticle(art.slug)}
                    className="group p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]/50 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                        {art.categoryLabel}
                      </span>
                      <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)] transition-colors">
                        {art.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                        {art.summary}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-primary)]">
                      <span>{t("helpPage.readArticle")}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {HELP_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const catArticles = hydratedArticles.filter((a) => a.category === cat.id);
              return (
                <section
                  key={cat.id}
                  className="h-full p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-[var(--text-primary)]">
                        {t(`helpPage.categories.${cat.id}.title`)}
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                        {t(`helpPage.categories.${cat.id}.description`)}
                      </p>
                    </div>
                    <ul className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                      {catArticles.map((art) => (
                        <li key={art.slug}>
                          <Link
                            to={ROUTE_BUILDERS.helpArticle(art.slug)}
                            className="text-sm text-[var(--text-secondary)] hover:text-[var(--brand-primary)] inline-flex items-center gap-1.5 transition-colors"
                          >
                            <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                            <span>{art.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </PublicSection>

      <PublicCtaBand
        title={t("helpPage.cta.title")}
        description={t("helpPage.cta.description")}
        primaryAction={{ label: t("helpPage.cta.primary"), to: ROUTES.FEATURES }}
        secondaryAction={{ label: t("helpPage.cta.secondary"), to: ROUTES.SECURITY }}
      />
    </div>
  );
}

export default HelpCenterPage;
