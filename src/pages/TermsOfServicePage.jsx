import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Scale } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import usePageMeta from "@/hooks/usePageMeta";
import LegalDocumentLayout from "@/components/public/LegalDocumentLayout";

const SECTION_KEYS = [
  "acceptance",
  "eligibility",
  "account",
  "acceptableUse",
  "content",
  "intellectualProperty",
  "termination",
  "availability",
  "privacyReference",
  "disclaimers",
  "liability",
  "changes",
];

function TermsOfServicePage() {
  const { t } = useTranslation();

  usePageMeta({
    title: t("termsPage.meta.title"),
    description: t("termsPage.meta.description"),
    path: ROUTES.TERMS,
  });

  const highlights = [
    { label: t("termsPage.highlights.ownership.label"), value: t("termsPage.highlights.ownership.value") },
    { label: t("termsPage.highlights.conduct.label"), value: t("termsPage.highlights.conduct.value") },
    { label: t("termsPage.highlights.service.label"), value: t("termsPage.highlights.service.value") },
  ];

  const sections = SECTION_KEYS.map((key) => ({
    id: key,
    title: t(`termsPage.sections.${key}.title`),
    content:
      key === "privacyReference" ? (
        <p>
          {t(`termsPage.sections.${key}.body`)}{" "}
          <Link to={ROUTES.PRIVACY} className="font-medium text-[var(--brand-primary)] hover:underline">
            {t("publicNav.footerLinks.privacy")}
          </Link>
          .
        </p>
      ) : (
        <p>{t(`termsPage.sections.${key}.body`)}</p>
      ),
  }));

  return (
    <LegalDocumentLayout
      breadcrumbs={[
        { label: t("publicCommon.home"), to: ROUTES.LANDING },
        { label: t("termsPage.breadcrumb") },
      ]}
      eyebrow={t("termsPage.eyebrow")}
      eyebrowIcon={Scale}
      badgeTone="accent"
      title={t("termsPage.title")}
      subtitle={t("termsPage.subtitle")}
      lastUpdated={t("termsPage.lastUpdated")}
      highlights={highlights}
      crossLink={{ label: t("termsPage.crossLink"), to: ROUTES.PRIVACY }}
      sections={sections}
    />
  );
}

export default TermsOfServicePage;
