import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="max-w-md w-full text-center space-y-5 p-8 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-[var(--brand-primary-subtle)] text-[var(--brand-primary)] flex items-center justify-center mx-auto">
          <Compass className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <div className="text-3xl font-extrabold tracking-tight font-mono text-[var(--brand-primary)]">
            404
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
            Page Not Found
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            The conversation channel or page you requested does not exist or has been moved.
          </p>
        </div>
        <div className="pt-2">
          <Link
            to={ROUTES.LANDING}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] hover:bg-[var(--brand-primary-hover)] transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to SAMVOX</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
