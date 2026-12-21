/**
 * Multi-Step Group Creation Wizard Modal
 * Step 1: Search and select initial members (min 1 required by groupValidation.createGroupSchema).
 * Step 2: Configure group icon, name, description, visibility, and initial member permissions.
 */

import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Users,
  ArrowRight,
  ArrowLeft,
  Camera,
  X,
  Check,
  Globe,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/common/Modal";
import { SearchInput } from "@/components/common/SearchInput";
import { Input } from "@/components/common/Input";
import { TextArea } from "@/components/common/TextArea";
import { Button } from "@/components/common/Button";
import { Avatar } from "@/components/common/Avatar";
import { Spinner } from "@/components/common/Spinner";
import { useUserSearch } from "@/features/user/hooks/useUserSearch";
import { useGroup } from "../hooks/useGroup";
import { validateFile } from "@/utils/fileHelpers";
import { APP_CONSTANTS } from "@/constants/appConstants";
import { ROUTE_BUILDERS } from "@/constants/routes";
import { cn } from "@/utils/cn";

export function CreateGroupModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [step, setStep] = useState(1);
  const [query, setQuery] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [iconFile, setIconFile] = useState(null);

  // Initial group permission toggles matching createGroupSchema
  const [allowMemberAdd, setAllowMemberAdd] = useState(false);
  const [allowMemberInvite, setAllowMemberInvite] = useState(true);
  const [allowMemberEditInfo, setAllowMemberEditInfo] = useState(false);
  const [allowMemberSendMessages, setAllowMemberSendMessages] = useState(true);

  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) {
      setStep(1);
      setSelectedUsers([]);
      setName("");
      setDescription("");
      setIsPublic(false);
      setIconFile(null);
      setAllowMemberAdd(false);
      setAllowMemberInvite(true);
      setAllowMemberEditInfo(false);
      setAllowMemberSendMessages(true);
      setQuery("");
    }
  }

  const {
    isSearchActive,
    searchResults,
    isSearching: isSearchingUsers,
    recentContacts,
    isLoadingRecent,
  } = useUserSearch(query, { enabled: isOpen });

  const results = isSearchActive ? searchResults : recentContacts;
  const isSearching = isSearchActive ? isSearchingUsers : isLoadingRecent;
  const { createGroup, isCreatingGroup } = useGroup();

  const iconPreviewUrl = useMemo(() => {
    if (!iconFile) return null;
    return URL.createObjectURL(iconFile);
  }, [iconFile]);

  useEffect(() => {
    return () => {
      if (iconPreviewUrl) URL.revokeObjectURL(iconPreviewUrl);
    };
  }, [iconPreviewUrl]);

  const toggleUserSelection = (user) => {
    const uid = (user.id || user._id).toString();
    setSelectedUsers((prev) => {
      const exists = prev.some((u) => (u.id || u._id).toString() === uid);
      if (exists) {
        return prev.filter((u) => (u.id || u._id).toString() !== uid);
      }
      const maxInitialMembers = APP_CONSTANTS?.GROUP?.MAX_BULK_ADD || 50;
      if (prev.length >= maxInitialMembers) {
        toast.warning(t("groups.toasts.maxInitialMembers", { count: maxInitialMembers }));
        return prev;
      }
      return [...prev, user];
    });
  };

  const handleIconChosen = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validateFile(file, {
      allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      maxSizeMB: 5,
    });

    if (!check.valid) {
      toast.error(t("groups.toasts.invalidIconTitle"), { description: check.error });
      return;
    }

    setIconFile(file);
    e.target.value = "";
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const minLen = APP_CONSTANTS?.GROUP?.MIN_NAME_LENGTH || 3;
    const maxLen = APP_CONSTANTS?.GROUP?.MAX_NAME_LENGTH || 60;

    if (trimmedName.length < minLen || trimmedName.length > maxLen) {
      toast.error(t("groups.toasts.nameLengthRange", { min: minLen, max: maxLen }));
      return;
    }

    if (selectedUsers.length === 0) {
      toast.error(t("groups.toasts.selectOneMember"));
      setStep(1);
      return;
    }

    const memberIds = selectedUsers.map((u) => (u.id || u._id).toString());

    const createdGroup = await createGroup({
      name: trimmedName,
      description: description.trim(),
      members: memberIds,
      isPublic,
      allowMemberAdd,
      allowMemberInvite,
      allowMemberEditInfo,
      allowMemberSendMessages,
      iconFile,
    });

    const newGroupId = createdGroup?.id || createdGroup?._id;
    onClose?.();
    if (newGroupId) {
      navigate(ROUTE_BUILDERS.chatRoom(newGroupId));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={step === 1 ? "New Group — Add Participants" : "New Group — Details"}
      size="md"
    >
      {step === 1 ? (
        <div className="space-y-4">
          <SearchInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery("")}
            placeholder="Search people by name or username..."
          />

          {/* Selected Member Chips */}
          {selectedUsers.length > 0 && (
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              {selectedUsers.map((user) => {
                const uid = (user.id || user._id).toString();
                return (
                  <span
                    key={uid}
                    className="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded-full text-xs font-medium bg-[var(--brand-primary)]/15 text-[var(--text-primary)] border border-[var(--brand-primary)]/30"
                  >
                    <Avatar size="xs" src={user.avatar} name={user.name} />
                    <span className="truncate max-w-[110px]">{user.name}</span>
                    <button
                      type="button"
                      onClick={() => toggleUserSelection(user)}
                      className="text-[var(--text-muted)] hover:text-rose-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                );
              })}
            </div>
          )}

          {/* Candidate Directory List */}
          <div className="max-h-64 overflow-y-auto divide-y divide-[var(--border-subtle)] border border-[var(--border-default)] rounded-xl">
            {isSearching ? (
              <div className="flex justify-center py-8">
                <Spinner size="md" />
              </div>
            ) : results.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                No contacts found matching "{query}".
              </div>
            ) : (
              results.map((user) => {
                const uid = (user.id || user._id).toString();
                const isSelected = selectedUsers.some(
                  (u) => (u.id || u._id).toString() === uid
                );

                return (
                  <button
                    key={uid}
                    type="button"
                    onClick={() => toggleUserSelection(user)}
                    className={cn(
                      "w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors",
                      isSelected
                        ? "bg-[var(--brand-primary)]/10"
                        : "hover:bg-[var(--bg-subtle)]"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar size="sm" src={user.avatar} name={user.name} />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                          {user.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          @{user.username}
                        </p>
                      </div>
                    </div>

                    <div
                      className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center border transition-colors shrink-0",
                        isSelected
                          ? "bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white"
                          : "border-[var(--border-default)]"
                      )}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
            <span className="text-xs text-[var(--text-muted)]">
              {selectedUsers.length} member{selectedUsers.length === 1 ? "" : "s"} selected
            </span>
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={selectedUsers.length === 0}
                onClick={() => setStep(2)}
              >
                Next
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {/* Group Icon Uploader */}
          <div className="flex items-center gap-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleIconChosen}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="relative group w-16 h-16 rounded-2xl border-2 border-dashed border-[var(--border-default)] bg-[var(--bg-subtle)] flex items-center justify-center overflow-hidden hover:border-[var(--brand-primary)] transition-colors shrink-0"
              title="Choose group icon"
            >
              {iconPreviewUrl ? (
                <img
                  src={iconPreviewUrl}
                  alt="Group icon preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Users className="w-6 h-6 text-[var(--text-muted)]" />
              )}
              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                <Camera className="w-4 h-4" />
              </div>
            </button>

            <div className="flex-1">
              <Input
                label="Group Name"
                placeholder="e.g., SAMVOX Engineering"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <TextArea
            label="Description (Optional)"
            placeholder="What is this community about?"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* Visibility Switch */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/50">
            <div className="flex items-center gap-2.5">
              {isPublic ? (
                <Globe className="w-4 h-4 text-[var(--brand-primary)]" />
              ) : (
                <Lock className="w-4 h-4 text-[var(--text-muted)]" />
              )}
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  {isPublic ? "Public Group" : "Private Group"}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {isPublic
                    ? "Anyone with the link can join directly"
                    : "New members require invite link or admin approval"}
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand-primary)] rounded cursor-pointer"
            />
          </div>

          {/* Initial Member Permissions */}
          <div className="space-y-2 pt-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Member Permissions
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <label className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--border-subtle)] cursor-pointer">
                <span className="text-[var(--text-secondary)]">Send messages</span>
                <input
                  type="checkbox"
                  checked={allowMemberSendMessages}
                  onChange={(e) => setAllowMemberSendMessages(e.target.checked)}
                  className="accent-[var(--brand-primary)]"
                />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--border-subtle)] cursor-pointer">
                <span className="text-[var(--text-secondary)]">Edit group info</span>
                <input
                  type="checkbox"
                  checked={allowMemberEditInfo}
                  onChange={(e) => setAllowMemberEditInfo(e.target.checked)}
                  className="accent-[var(--brand-primary)]"
                />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--border-subtle)] cursor-pointer">
                <span className="text-[var(--text-secondary)]">Add members</span>
                <input
                  type="checkbox"
                  checked={allowMemberAdd}
                  onChange={(e) => setAllowMemberAdd(e.target.checked)}
                  className="accent-[var(--brand-primary)]"
                />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--border-subtle)] cursor-pointer">
                <span className="text-[var(--text-secondary)]">Share invite link</span>
                <input
                  type="checkbox"
                  checked={allowMemberInvite}
                  onChange={(e) => setAllowMemberInvite(e.target.checked)}
                  className="accent-[var(--brand-primary)]"
                />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setStep(1)}
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              Back
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isCreatingGroup}
              disabled={!name.trim()}
            >
              Create Group ({selectedUsers.length})
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export default CreateGroupModal;