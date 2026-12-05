import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  MessageSquare,
  Users,
  Paperclip,
  Activity,
  Settings,
  MonitorSmartphone,
  Check,
  CheckCheck,
  Mic,
  FileText,
  Layers,
  Image,
  Video,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import usePageMeta from "@/hooks/usePageMeta";
import PublicPageHero, { HeroActionLink } from "@/components/public/PublicPageHero";
import PublicSection from "@/components/public/PublicSection";

const DEMO_TABS = [
  { id: "messaging", icon: MessageSquare },
  { id: "groups", icon: Users },
  { id: "media", icon: Paperclip },
  { id: "sessions", icon: MonitorSmartphone },
];

const MEDIA_CATEGORIES = [
  { key: "images", icon: Image },
  { key: "voice", icon: Mic },
  { key: "documents", icon: FileText },
  { key: "videos", icon: Video },
];

function InteractiveFeatureDemo({ t }) {
  const [activeTab, setActiveTab] = useState("messaging");

  return (
    <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-app)] shadow-sm overflow-hidden">
      {/* Tab Selector */}
      <div
        role="tablist"
        aria-label={t("featuresPage.demo.ariaLabel")}
        className="flex border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-1.5 gap-1 overflow-x-auto"
      >
        {DEMO_TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-fit inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isSelected
                  ? "bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t(`featuresPage.demo.tabs.${tab.id}`)}</span>
            </button>
          );
        })}
      </div>

      {/* Controlled Mockup Body */}
      <div className="p-5 min-h-[210px] flex flex-col justify-between bg-[var(--bg-surface)]">
        {activeTab === "messaging" && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] max-w-[85%] text-[var(--text-primary)]">
              {t("featuresPage.demo.messaging.incoming")}
            </div>
            <div className="p-3 rounded-lg bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] max-w-[85%] ml-auto">
              {t("featuresPage.demo.messaging.outgoing")}
            </div>
            <div className="flex items-center justify-end gap-1 text-[10px] text-[var(--text-muted)] font-mono">
              <span>{t("featuresPage.demo.messaging.status")}</span>
              <CheckCheck className="w-3.5 h-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
            </div>
          </div>
        )}

        {activeTab === "groups" && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
              <span className="font-semibold text-[var(--text-primary)]">
                {t("featuresPage.demo.groups.name")}
              </span>
              <span className="px-2 py-0.5 rounded bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)] font-medium">
                {t("featuresPage.demo.groups.badge")}
              </span>
            </div>
            <ul className="space-y-2 text-[var(--text-secondary)]">
              <li className="flex items-center justify-between">
                <span>{t("featuresPage.demo.groups.roleOwner")}</span>
                <span className="font-mono text-[11px] text-[var(--brand-primary)]">Owner</span>
              </li>
              <li className="flex items-center justify-between">
                <span>{t("featuresPage.demo.groups.roleAdmin")}</span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">Admin</span>
              </li>
              <li className="flex items-center justify-between">
                <span>{t("featuresPage.demo.groups.roleMember")}</span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">Member</span>
              </li>
            </ul>
          </div>
        )}

        {activeTab === "media" && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]">
              <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                <Mic className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-[var(--text-primary)]">
                  {t("featuresPage.demo.media.voiceLabel")}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {t("featuresPage.demo.media.voiceMeta")}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]">
              <div className="w-8 h-8 rounded-lg bg-[var(--brand-accent-subtle)] text-[var(--brand-accent)] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-[var(--text-primary)]">
                  {t("featuresPage.demo.media.docLabel")}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {t("featuresPage.demo.media.docMeta")}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "sessions" && (
          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-lg border border-[var(--brand-primary)]/30 bg-[var(--bg-surface-elevated)] flex items-center justify-between">
              <div>
                <div className="font-semibold text-[var(--text-primary)]">
                  {t("featuresPage.demo.sessions.current")}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {t("featuresPage.demo.sessions.currentMeta")}
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] font-medium">
                Active
              </span>
            </div>
            <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] flex items-center justify-between">
              <div>
                <div className="font-semibold text-[var(--text-primary)]">
                  {t("featuresPage.demo.sessions.other")}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {t("featuresPage.demo.sessions.otherMeta")}
                </div>
              </div>
              <span className="px-2 py-0.5 rounded border border-[var(--border-default)] text-[var(--text-secondary)]">
                Revocable
              </span>
            </div>
          </div>
        )}

        <div className="pt-3 mt-3 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
          {t("featuresPage.demo.caption")}
        </div>
      </div>
    </div>
  );
}

function FeaturesPage() {
  const { t } = useTranslation();

  usePageMeta({
    title: t("featuresPage.meta.title"),
    description: t("featuresPage.meta.description"),
    path: ROUTES.FEATURES,
  });

  const sections = [
    {
      id: "messaging",
      icon: MessageSquare,
      items: ["direct", "statuses", "typing", "actions"],
    },
    {
      id: "groups",
      icon: Users,
      items: ["creation", "roles", "settings", "invites"],
    },
    {
      id: "realtime",
      icon: Activity,
      items: ["presence", "delivery", "reconnect", "notifications"],
    },
    {
      id: "account",
      icon: Settings,
      items: ["profile", "privacy", "themes", "export"],
    },
    {
      id: "sessions",
      icon: MonitorSmartphone,
      items: ["limit", "metadata", "revoke", "alerts"],
    },
  ];

  return (
    <div>
      <PublicPageHero
        breadcrumbs={[
          { label: t("publicCommon.home"), to: ROUTES.LANDING },
          { label: t("featuresPage.breadcrumb") },
        ]}
        eyebrow={t("featuresPage.hero.eyebrow")}
        eyebrowIcon={Layers}
        title={t("featuresPage.hero.title")}
        subtitle={t("featuresPage.hero.subtitle")}
        actions={
          <>
            <HeroActionLink to={ROUTES.AUTH.REGISTER} variant="primary">
              {t("landing.getStarted")}
            </HeroActionLink>
            <HeroActionLink to={ROUTES.SECURITY} variant="secondary">
              {t("featuresPage.hero.secondaryAction")}
            </HeroActionLink>
          </>
        }
        visual={<InteractiveFeatureDemo t={t} />}
      />

      {/* Capability Sections */}
      {sections.map((sec, sIdx) => {
        const Icon = sec.icon;
        const surface = sIdx % 2 === 0 ? "app" : "surface";
        return (
          <PublicSection key={sec.id} id={sec.id} surface={surface}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  {t(`featuresPage.sections.${sec.id}.title`)}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {t(`featuresPage.sections.${sec.id}.subtitle`)}
                </p>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {sec.items.map((itemKey) => (
                  <div
                    key={itemKey}
                    className="h-full p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                      <h3 className="text-sm font-bold text-[var(--text-primary)]">
                        {t(`featuresPage.sections.${sec.id}.items.${itemKey}.title`)}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {t(`featuresPage.sections.${sec.id}.items.${itemKey}.description`)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </PublicSection>
        );
      })}

      {/* Supported Media Categories */}
      <PublicSection id="media-sharing" surface="surface">
        <div className="max-w-2xl mb-8 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
            {t("featuresPage.mediaOverview.eyebrow")}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {t("featuresPage.mediaOverview.title")}
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            {t("featuresPage.mediaOverview.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MEDIA_CATEGORIES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.key}
                className="h-full p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] space-y-2.5"
              >
                <div className="w-9 h-9 rounded-lg bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  {t(`featuresPage.mediaOverview.items.${item.key}.title`)}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {t(`featuresPage.mediaOverview.items.${item.key}.description`)}
                </p>
              </div>
            );
          })}
        </div>
      </PublicSection>
    </div>
  );
}

export default FeaturesPage;
