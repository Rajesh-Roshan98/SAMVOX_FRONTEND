import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/constants/routes';
import { Compass, Home } from 'lucide-react';
import { Button } from '@/components/common/Button';
import usePageMeta from '@/hooks/usePageMeta';

/**
 * NotFoundPage (404 Fallback)
 * Graceful error screen for invalid route paths or missing conversation resources.
 */
function NotFoundPage() {
  const { t } = useTranslation();
  usePageMeta({ title: 'Page Not Found' });
  return (
    <div className="min-h-dvh flex items-center justify-center p-4 sm:p-6 bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="max-w-md w-full text-center space-y-5 p-8 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-sm">
        
        {/* ================= ICON EMBLEM ================= */}
        <div className="w-12 h-12 rounded-xl bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center mx-auto">
          <Compass className="w-6 h-6" />
        </div>

        {/* ================= 404 CODE & MESSAGE ================= */}
        <div className="space-y-1">
          <div className="text-3xl font-extrabold tracking-tight font-mono text-[var(--brand-primary)]">
            404
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
            {t('pages.notFound.title')}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            {t('pages.notFound.description')}
          </p>
        </div>

        {/* ================= RETURN ACTION ================= */}
        <div className="pt-2 flex justify-center gap-3">
          <Link to={ROUTES.LANDING}>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Home className="w-3.5 h-3.5" />}
            >
              {t('pages.notFound.goHome')}
            </Button>
          </Link>
        </div>

      </div>
    </div>
  );
}

// ================= EXPORTS =================
export default NotFoundPage;
