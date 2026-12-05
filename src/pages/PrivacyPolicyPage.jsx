import { useTranslation } from "react-i18next";
import { Database } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import usePageMeta from "@/hooks/usePageMeta";
import LegalDocumentLayout from "@/components/public/LegalDocumentLayout";

const SECTION_KEYS = [
  "intro",
  "accountData",
  "messages",
  "deviceSession",
  "media",
  "cookies",
  "usage",
  "providers",
  "retention",
  "security",
  "rights",
  "children",
  "updates",
];

function PrivacyPolicyPage() {
  const { t } = useTranslation();

  usePageMeta({
    title: t("privacyPage.meta.title"),
    description: t("privacyPage.meta.description"),
    path: ROUTES.PRIVACY,
  });

  const highlights = [
    { label: t("privacyPage.highlights.storage.label"), value: t("privacyPage.highlights.storage.value") },
    { label: t("privacyPage.highlights.tracking.label"), value: t("privacyPage.highlights.tracking.value") },
    { label: t("privacyPage.highlights.control.label"), value: t("privacyPage.highlights.control.value") },
  ];

  const sections = SECTION_KEYS.map((key) => ({
    id: key,
    title: t(`privacyPage.sections.${key}.title`),
    content: <p>{t(`privacyPage.sections.${key}.body`)}</p>,
  }));

  return (
    <LegalDocumentLayout
      breadcrumbs={[
        { label: t("publicCommon.home"), to: ROUTES.LANDING },
        { label: t("privacyPage.breadcrumb") },
      ]}
      eyebrow={t("privacyPage.eyebrow")}
      eyebrowIcon={Database}
      badgeTone="primary"
      title={t("privacyPage.title")}
      subtitle={t("privacyPage.subtitle")}
      lastUpdated={t("privacyPage.lastUpdated")}
      highlights={highlights}
      crossLink={{ label: t("privacyPage.crossLink"), to: ROUTES.TERMS }}
      sections={sections}
    />
  );
}

export default PrivacyPolicyPage;
