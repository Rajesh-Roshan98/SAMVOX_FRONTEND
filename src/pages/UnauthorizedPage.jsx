import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/constants/routes';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/common/Button';
import usePageMeta from '@/hooks/usePageMeta';

/**
 * UnauthorizedPage (403 Forbidden)
 * Displays when an unauthenticated or permission-deficient session attempts to access a protected app route.
 */
function UnauthorizedPage() {
  const { t } = useTranslation();
  usePageMeta({ title: 'Unauthorized' });
  return (
    <div className="min-h-dvh flex items-center justify-center p-4 sm:p-6 bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="max-w-md w-full text-center space-y-5 p-8 rounded-xl border border-[var(--destructive)]/30 bg-[var(--bg-surface)] shadow-sm">
        
        {/* ================= ICON EMBLEM ================= */}
        <div className="w-12 h-12 rounded-xl bg-[var(--destructive-subtle)] text-[var(--destructive)] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>

        {/* ================= 403 CODE & MESSAGE ================= */}
        <div className="space-y-1">
          <div className="text-3xl font-extrabold tracking-tight font-mono text-[var(--destructive)]">
            403
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
            {t('pages.unauthorized.title')}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            {t('pages.unauthorized.description')}
          </p>
        </div>

        {/* ================= RETURN ACTION ================= */}
        <div className="pt-2 flex justify-center gap-3">
          <Link to={ROUTES.CHAT.BASE}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
            >
              {t('pages.notFound.goChats')}
            </Button>
          </Link>
        </div>

      </div>
    </div>
  );
}

// ================= EXPORTS =================
export default UnauthorizedPage;
