/**
 * Account Lifecycle, Data & Storage Quality, GDPR Export & Reset Settings Panel
 * Maps to PATCH /settings/data-storage, POST /settings/export-data, and POST /settings/reset.
 */

import { useState } from "react";
import { Download, RotateCcw, HardDrive } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";

export function AccountSettings({
  dataAndStorage = {},
  isResetting,
  isExportingData,
  onUpdateDataStorage,
  onRequestExport,
  onResetSettings,
}) {
  const [exportFormat, setExportFormat] = useState("json");
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const handleConfirmReset = async () => {
    await onResetSettings?.();
    setIsResetConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          Account, Data & Storage
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Manage media upload compression, GDPR data portability exports, and default preferences.
        </p>
      </div>

      {/* Data & Storage Quality */}
      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5">
          <div className="flex items-start gap-2.5">
            <HardDrive className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Media Upload Quality
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Choose compression level when uploading images and videos
              </p>
            </div>
          </div>
          <select
            value={dataAndStorage.mediaUploadQuality || "standard"}
            onChange={(e) =>
              onUpdateDataStorage?.({ mediaUploadQuality: e.target.value })
            }
            className="sm:w-40 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] shrink-0"
          >
            <option value="standard">Standard (Balanced)</option>
            <option value="hd">HD (High Quality)</option>
          </select>
        </div>

        <label className="flex items-center justify-between gap-3 p-3.5 cursor-pointer">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Low-Data Mode
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Reduce background network bandwidth on metered connections
            </p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(dataAndStorage.lowDataUsageCalls)}
            onChange={(e) =>
              onUpdateDataStorage?.({ lowDataUsageCalls: e.target.checked })
            }
            className="h-4 w-4 accent-[var(--brand-primary)] cursor-pointer shrink-0"
          />
        </label>
      </div>

      {/* GDPR Data Export */}
      <div className="p-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-3">
        <div>
          <h4 className="text-xs font-bold text-[var(--text-primary)]">
            Export Your Account Data
          </h4>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Request a downloadable archive of your profile, settings, and account activity (limited to once every 24 hours).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
          >
            <option value="json">JSON Archive (.json)</option>
            <option value="html">Readable Report (.html)</option>
          </select>

          <Button
            type="button"
            variant="outline"
            size="xs"
            isLoading={isExportingData}
            onClick={() => onRequestExport?.(exportFormat)}
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Request Export
          </Button>
        </div>
      </div>

      {/* Reset Preferences */}
      <div className="p-4 rounded-2xl border border-rose-500/25 bg-rose-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold text-rose-500">
            Reset All Preferences
          </h4>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Restore privacy, notification, chat, appearance, and security settings to factory defaults.
          </p>
        </div>

        <Button
          type="button"
          variant="danger"
          size="xs"
          isLoading={isResetting}
          onClick={() => setIsResetConfirmOpen(true)}
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
          Reset Defaults
        </Button>
      </div>

      <Modal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        title="Reset All Settings?"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            This will restore all your privacy, notification, theme, chat, and security settings back to SAMVOX defaults.
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsResetConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={isResetting}
              onClick={handleConfirmReset}
            >
              Confirm Reset
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default AccountSettings;