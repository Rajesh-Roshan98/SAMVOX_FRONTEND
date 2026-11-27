/**
 * Read-Only Account Metadata & Verification Summary Card
 * Displays email, account status, join date, and shortcut to Settings.
 */

import { Link } from "react-router-dom";
import { Mail, Calendar, ShieldCheck, Settings } from "lucide-react";
import { formatDate } from "@/utils/dateUtils";
import { ROUTES } from "@/constants/routes";

export function UserInfo({ profile }) {
  if (!profile) return null;

  return (
    <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Account Overview
        </h2>
        <Link
          to={ROUTES.SETTINGS.BASE}
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-primary)] hover:underline"
        >
          <Settings className="w-3.5 h-3.5" />
          Preferences
        </Link>
      </div>

      <div className="space-y-3 text-xs">
        <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)]">
          <Mail className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-[var(--text-muted)]">Email Address</p>
            <p className="font-medium text-[var(--text-primary)] truncate mt-0.5">
              {profile.email || "Not linked"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)]">
          <Calendar className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-[var(--text-muted)]">Member Since</p>
            <p className="font-medium text-[var(--text-primary)] mt-0.5">
              {profile.createdAt ? formatDate(profile.createdAt) : "Verified Member"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)]">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-[var(--text-muted)]">Account Security</p>
            <p className="font-medium text-[var(--text-primary)] mt-0.5">
              {profile.isEmailVerified ? "Email Verified · Active" : "Standard Account"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default UserInfo;