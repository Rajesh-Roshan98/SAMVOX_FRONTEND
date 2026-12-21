import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Mail,
  ShieldCheck,
  Clock,
  Send,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import usePageMeta from "@/hooks/usePageMeta";
import { ROUTES } from "@/constants/routes";
import { Input } from "@/components/common/Input";
import { TextArea } from "@/components/common/TextArea";
import { Button } from "@/components/common/Button";
import Reveal from "@/features/landing/components/Reveal";

const CONTACT_CHANNELS = [
  {
    icon: Mail,
    titleKey: "contact.channels.supportTitle",
    detailKey: "contact.channels.supportDetail",
    descKey: "contact.channels.supportDesc",
  },
  {
    icon: ShieldCheck,
    titleKey: "contact.channels.securityTitle",
    detailKey: "contact.channels.securityDetail",
    descKey: "contact.channels.securityDesc",
  },
  {
    icon: Clock,
    titleKey: "contact.channels.responseTitle",
    detailKey: "contact.channels.responseDetail",
    descKey: "contact.channels.responseDesc",
  },
];

export function ContactPage() {
  const { t } = useTranslation();

  usePageMeta({
    title: t("contact.metaTitle"),
    description: t("contact.metaDesc"),
    path: ROUTES.CONTACT,
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const next = {};
    if (!formData.name.trim()) next.name = t("contact.form.validationName");
    if (!formData.email.trim()) {
      next.email = t("contact.form.validationEmail");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      next.email = t("contact.form.validationEmailInvalid");
    }
    if (!formData.subject.trim()) next.subject = t("contact.form.validationSubject");
    if (formData.message.trim().length < 10) {
      next.message = t("contact.form.validationMessage");
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      setSubmitted(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
      toast.success(t("contact.form.toastSuccess"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative w-full overflow-hidden">
      {/* Subtle Ambient Background Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(15,118,110,0.09),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.12),transparent_65%)]"
      />

      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-20">
        {/* Header */}
        <Reveal className="text-center max-w-2xl mx-auto space-y-3 mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]">
            <Mail className="w-3.5 h-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>{t("contact.badge")}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {t("contact.title")}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {t("contact.subtitle")}
          </p>
        </Reveal>

        {/* Two-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Channels & Help Center */}
          <Reveal delay={80} className="lg:col-span-5 space-y-4">
            {CONTACT_CHANNELS.map(({ icon: Icon, titleKey, detailKey, descKey }) => (
              <div
                key={titleKey}
                className="flex items-start gap-3.5 p-5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    {t(titleKey)}
                  </h2>
                  <p className="text-xs font-semibold text-[var(--brand-primary)] mt-0.5">
                    {t(detailKey)}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                    {t(descKey)}
                  </p>
                </div>
              </div>
            ))}

            {/* Help Center Callout */}
            <Link
              to={ROUTES.HELP}
              className="group flex items-center justify-between gap-3 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--brand-primary)]/40 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <HelpCircle
                  className="w-5 h-5 text-[var(--brand-primary)] shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {t("contact.helpTitle")}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {t("contact.helpDesc")}
                  </p>
                </div>
              </div>
              <ArrowRight
                className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--brand-primary)] group-hover:translate-x-0.5 transition-all shrink-0"
                aria-hidden="true"
              />
            </Link>
          </Reveal>

          {/* Right: Contact Form */}
          <Reveal delay={140} className="lg:col-span-7">
            <div className="rounded-3xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-sm">
              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-bold text-[var(--text-primary)]">
                      {t("contact.success.title")}
                    </h2>
                    <p className="text-sm text-[var(--text-muted)] max-w-sm mx-auto">
                      {t("contact.success.desc")}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSubmitted(false)}
                  >
                    {t("contact.success.another")}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label={t("contact.form.nameLabel")}
                      name="name"
                      type="text"
                      placeholder={t("contact.form.namePlaceholder")}
                      value={formData.name}
                      onChange={handleChange}
                      error={errors.name}
                      required
                    />
                    <Input
                      label={t("contact.form.emailLabel")}
                      name="email"
                      type="email"
                      placeholder={t("contact.form.emailPlaceholder")}
                      value={formData.email}
                      onChange={handleChange}
                      error={errors.email}
                      required
                    />
                  </div>

                  <Input
                    label={t("contact.form.subjectLabel")}
                    name="subject"
                    type="text"
                    placeholder={t("contact.form.subjectPlaceholder")}
                    value={formData.subject}
                    onChange={handleChange}
                    error={errors.subject}
                    required
                  />

                  <TextArea
                    label={t("contact.form.messageLabel")}
                    name="message"
                    rows={5}
                    placeholder={t("contact.form.messagePlaceholder")}
                    value={formData.message}
                    onChange={handleChange}
                    error={errors.message}
                    required
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isSubmitting}
                    className="w-full sm:w-auto gap-2 bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)]"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{t("contact.form.submit")}</span>
                  </Button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

export default ContactPage;
