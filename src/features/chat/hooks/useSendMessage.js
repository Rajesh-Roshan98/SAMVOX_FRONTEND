/**
 * Optimistic Message Dispatch & Media Upload Orchestrator
 * Handles text, reply, file attachment, and voice note messages with instant timeline feedback
 * and retry recovery on failure.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/i18n";
import { messageApi } from "../api/messageApi";
import { uploadApi } from "@/services/api/uploadApi";
import { queryKeys } from "@/constants/queryKeys";
import { playSound } from "@/utils/soundManager";
import { authStore } from "@/features/auth/store/authStore";
import { APP_CONSTANTS } from "@/constants/appConstants";
import { tryEncryptDirectText } from "@/services/crypto/e2eeMessageHelper";
import { tryEncryptGroupText, getGroupRoomKey } from "@/services/crypto/e2eeGroupHelper";
import { cryptoKeyStore } from "@/services/crypto/cryptoKeyStore";
import { userApi } from "@/features/user/api/userApi";
import {
  isE2EESupported,
  importPublicKeySpki,
  deriveSharedAesKey,
  encryptFile,
} from "@/services/crypto/e2eeService";

async function resolveActiveAesKey({
  currentUserId,
  peerUserId,
  isDirectChat,
  isGroupTarget,
  groupId,
  groupEncryption,
}) {
  if (!isE2EESupported() || !currentUserId) return null;

  if (isGroupTarget && groupEncryption?.isEncrypted) {
    const keyVersion = groupEncryption.currentKeyVersion || 1;
    const roomKey = await getGroupRoomKey({ groupId, currentUserId, keyVersion });
    return roomKey ? { aesKey: roomKey, senderKeyId: keyVersion } : null;
  }

  if (isDirectChat && peerUserId) {
    const identity = await cryptoKeyStore.getIdentityKey(currentUserId);
    if (!identity?.privateKey) return null;

    let peerEntry = cryptoKeyStore.getCachedPeerPublicKey(peerUserId);
    if (!peerEntry?.cryptoKey) {
      const res = await userApi.getPublicKey(peerUserId);
      const data = res?.data ?? res;
      if (!data?.publicKey) return null;
      const cryptoKey = await importPublicKeySpki(data.publicKey);
      peerEntry = { publicKeySpki: data.publicKey, keyVersion: data.keyVersion || 1, cryptoKey };
      cryptoKeyStore.setCachedPeerPublicKey(peerUserId, peerEntry);
    }

    const aesKey = await deriveSharedAesKey(identity.privateKey, peerEntry.cryptoKey);
    return aesKey ? { aesKey, senderKeyId: identity.keyVersion || 1 } : null;
  }

  return null;
}

/**
 * Resolves backend MESSAGE_TYPES enum from uploaded file MIME type.
 */
function resolveMessageTypeFromFile(file, isVoice = false) {
  if (isVoice) return "voice";
  if (!file?.type) return "document";
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  return "document";
}

export function useSendMessage(
  targetId,
  targetModel = APP_CONSTANTS?.TARGET_MODELS?.CHAT || "Chat",
  peerUserId = null,
  groupEncryption = null
) {
  const queryClient = useQueryClient();
  const currentUser = authStore((state) => state.user);
  const queryKey = queryKeys.messages.infinite(targetId);

  const sendMutation = useMutation({
    mutationFn: async ({
      content = "",
      files = [],
      voiceBlob = null,
      voiceDuration = 0,
      replyTo = null,
      mentions = [],
      isDisappearing = false,
      expiresIn = undefined,
    }) => {
      let type = "text";
      let mediaUrl = undefined;
      let mediaDetails = undefined;
      let attachments = undefined;
      let mediaEncryptionFields = null;

      const currentUserId = currentUser?.id || currentUser?._id;
      const isDirectChat = targetModel === (APP_CONSTANTS?.TARGET_MODELS?.CHAT || "Chat");
      const isGroupTarget = targetModel === (APP_CONSTANTS?.TARGET_MODELS?.GROUP || "Group");
      const hasMedia = Boolean(voiceBlob) || (Array.isArray(files) && files.length > 0);
      const activeAes = hasMedia
        ? await resolveActiveAesKey({
            currentUserId,
            peerUserId,
            isDirectChat,
            isGroupTarget,
            groupId: targetId,
            groupEncryption,
          })
        : null;

      // 1. Handle Voice Note Upload
      if (voiceBlob) {
        type = "voice";
        const voiceFile = new File([voiceBlob], `voice-${Date.now()}.webm`, {
          type: voiceBlob.type || "audio/webm",
        });

        if (activeAes?.aesKey) {
          const enc = await encryptFile(activeAes.aesKey, voiceFile);
          const uploaded = await uploadApi.uploadEncryptedMedia(enc.encryptedBlob);
          const asset = uploaded?.file || uploaded;

          mediaUrl = asset.url;
          mediaDetails = {
            publicId: asset.publicId,
            resourceType: asset.resourceType || "raw",
            fileName: enc.originalFileName || voiceFile.name,
            mimeType: enc.originalMimeType || voiceFile.type,
            size: enc.originalSize || voiceFile.size,
            duration: voiceDuration || asset.duration || 0,
          };
          mediaEncryptionFields = {
            isEncrypted: true,
            encryptionVersion: 1,
            senderKeyId: activeAes.senderKeyId,
            mediaIv: enc.iv,
            originalMimeType: enc.originalMimeType,
            originalFileName: enc.originalFileName,
            originalSize: enc.originalSize,
          };
        } else {
          const uploaded = await uploadApi.uploadVoice(voiceFile);
          const asset = uploaded?.file || uploaded;

          mediaUrl = asset.url;
          mediaDetails = {
            publicId: asset.publicId,
            resourceType: asset.resourceType || "video",
            fileName: asset.fileName || voiceFile.name,
            mimeType: asset.mimeType || voiceFile.type,
            size: asset.size || voiceFile.size,
            duration: voiceDuration || asset.duration || 0,
          };
        }
      }
      // 2. Handle Single or Multiple File Attachments
      else if (Array.isArray(files) && files.length > 0) {
        type = resolveMessageTypeFromFile(files[0]);

        if (files.length === 1) {
          if (activeAes?.aesKey) {
            const enc = await encryptFile(activeAes.aesKey, files[0]);
            const uploaded = await uploadApi.uploadEncryptedMedia(enc.encryptedBlob);
            const asset = uploaded?.file || uploaded;

            mediaUrl = asset.url;
            mediaDetails = {
              publicId: asset.publicId,
              resourceType: asset.resourceType || "raw",
              fileName: enc.originalFileName || files[0].name,
              mimeType: enc.originalMimeType || files[0].type,
              size: enc.originalSize || files[0].size,
            };
            attachments = [
              {
                url: asset.url,
                ...mediaDetails,
                iv: enc.iv,
                originalMimeType: enc.originalMimeType,
                originalFileName: enc.originalFileName,
                originalSize: enc.originalSize,
              },
            ];
            mediaEncryptionFields = {
              isEncrypted: true,
              encryptionVersion: 1,
              senderKeyId: activeAes.senderKeyId,
              mediaIv: enc.iv,
              originalMimeType: enc.originalMimeType,
              originalFileName: enc.originalFileName,
              originalSize: enc.originalSize,
            };
          } else {
            const uploaded = await uploadApi.uploadChatMedia(files[0]);
            const asset = uploaded?.file || uploaded;

            mediaUrl = asset.url;
            mediaDetails = {
              publicId: asset.publicId,
              resourceType: asset.resourceType || "image",
              fileName: asset.fileName || files[0].name,
              mimeType: asset.mimeType || files[0].type,
              size: asset.size || files[0].size,
            };
            attachments = [{ url: asset.url, ...mediaDetails }];
          }
        } else if (activeAes?.aesKey) {
          const encryptedAttachments = [];
          for (const file of files) {
            const enc = await encryptFile(activeAes.aesKey, file);
            const uploaded = await uploadApi.uploadEncryptedMedia(enc.encryptedBlob);
            const asset = uploaded?.file || uploaded;
            encryptedAttachments.push({
              url: asset.url,
              publicId: asset.publicId,
              resourceType: asset.resourceType || "raw",
              fileName: enc.originalFileName || file.name,
              mimeType: enc.originalMimeType || file.type || "application/octet-stream",
              size: enc.originalSize || file.size || 0,
              iv: enc.iv,
              originalMimeType: enc.originalMimeType,
              originalFileName: enc.originalFileName,
              originalSize: enc.originalSize,
            });
          }
          attachments = encryptedAttachments;
          mediaUrl = attachments[0]?.url;
          mediaEncryptionFields = {
            isEncrypted: true,
            encryptionVersion: 1,
            senderKeyId: activeAes.senderKeyId,
            mediaIv: attachments[0]?.iv,
            originalMimeType: attachments[0]?.originalMimeType,
            originalFileName: attachments[0]?.originalFileName,
            originalSize: attachments[0]?.originalSize,
          };
        } else {
          const uploaded = await uploadApi.uploadMultipleMedia(files);
          const list = Array.isArray(uploaded) ? uploaded : uploaded?.files || [];
          attachments = list.map((asset, i) => ({
            url: asset.url,
            publicId: asset.publicId,
            resourceType: asset.resourceType || "image",
            fileName: asset.fileName || files[i]?.name || "attachment",
            mimeType: asset.mimeType || files[i]?.type || "application/octet-stream",
            size: asset.size || files[i]?.size || 0,
          }));
          mediaUrl = attachments[0]?.url;
        }
      }

      // 3. Encrypt 1-to-1 or Group text messages when E2EE keys are available
      const trimmedContent = content.trim();
      let encryptedFields = null;

      if (trimmedContent) {
        if (isDirectChat && peerUserId) {
          encryptedFields = await tryEncryptDirectText({
            currentUserId,
            peerUserId,
            plaintext: trimmedContent,
          });
        } else if (isGroupTarget && groupEncryption?.isEncrypted) {
          encryptedFields = await tryEncryptGroupText({
            groupId: targetId,
            currentUserId,
            keyVersion: groupEncryption.currentKeyVersion || 1,
            plaintext: trimmedContent,
          });
        }
      }

      // 4. Construct strictly validated sendMessageSchema payload
      const payload = {
        targetId,
        targetModel,
        type,
        ...(mediaEncryptionFields || {}),
        ...(encryptedFields
          ? encryptedFields
          : trimmedContent
          ? { content: trimmedContent }
          : {}),
        ...(mediaUrl && { mediaUrl }),
        ...(mediaDetails && { mediaDetails }),
        ...(attachments && { attachments }),
        ...(replyTo && { replyTo: replyTo.id || replyTo._id || replyTo }),
        ...(mentions.length > 0 && { mentions }),
        ...(isDisappearing && { isDisappearing: true, expiresIn }),
      };

      const saved = await messageApi.sendMessage(payload);
      if ((encryptedFields || mediaEncryptionFields) && saved && typeof saved === "object") {
        // Attach local plaintext only in client memory for instant display without waiting for re-decrypt
        return {
          ...saved,
          ...(trimmedContent && encryptedFields ? { _localPlaintext: trimmedContent } : {}),
        };
      }
      return saved;
    },

    onMutate: async (variables) => {
      const isSoundEnabled =
        queryClient.getQueryData(queryKeys.settings.all())?.notifications?.sound !== false;
      playSound("outgoing", isSoundEnabled);
      await queryClient.cancelQueries({ queryKey });

      const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const senderId = currentUser?.id || currentUser?._id;
      const inferredType = variables.voiceBlob
        ? "voice"
        : variables.files?.length > 0
        ? resolveMessageTypeFromFile(variables.files[0])
        : "text";

      const optimisticMessage = {
        id: tempId,
        tempId,
        targetId,
        targetModel,
        senderId,
        sender: currentUser,
        type: inferredType,
        content: variables.content?.trim() || "",
        replyTo: variables.replyTo || null,
        reactions: [],
        attachments: [],
        createdAt: new Date().toISOString(),
        status: { sent: false, delivered: false, seen: false },
        _optimisticStatus: "sending",
        _retryPayload: variables,
      };

      // Insert optimistic message into page 0
      queryClient.setQueryData(queryKey, (oldData) => {
        if (!oldData?.pages || oldData.pages.length === 0) {
          return {
            pages: [{ messages: [optimisticMessage], page: 1, hasMore: false }],
            pageParams: [1],
          };
        }

        const updatedPages = [...oldData.pages];
        updatedPages[0] = {
          ...updatedPages[0],
          messages: [optimisticMessage, ...(updatedPages[0].messages || [])],
        };
        return { ...oldData, pages: updatedPages };
      });

      // Update sidebar preview snippet immediately
      queryClient.setQueryData(queryKeys.chats.list(), (oldChats) => {
        if (!Array.isArray(oldChats)) return oldChats;
        return oldChats.map((chat) =>
          (chat.id || chat._id) === targetId
            ? {
                ...chat,
                lastMessage: optimisticMessage,
                updatedAt: optimisticMessage.createdAt,
              }
            : chat
        );
      });

      return { tempId };
    },

    onSuccess: (serverMessage, _, context) => {
      const confirmed = serverMessage?.message || serverMessage;

      queryClient.setQueryData(queryKey, (oldData) => {
        if (!oldData?.pages) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            messages: (page.messages || []).map((m) =>
              m.tempId === context?.tempId || m.id === context?.tempId ? confirmed : m
            ),
          })),
        };
      });

      queryClient.invalidateQueries({ queryKey: queryKeys.chats.list() });
    },

    onError: (err, _, context) => {
      const isSoundEnabled =
        queryClient.getQueryData(queryKeys.settings.all())?.notifications?.sound !== false;
      playSound("error", isSoundEnabled);
      queryClient.setQueryData(queryKey, (oldData) => {
        if (!oldData?.pages) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            messages: (page.messages || []).map((m) =>
              m.tempId === context?.tempId
                ? { ...m, _optimisticStatus: "failed" }
                : m
            ),
          })),
        };
      });

      toast.error(i18n.t("toast.titles.sendFailed"), {
        description: err.message,
      });
    },
  });

  const retrySendMessage = async (failedMessage) => {
    if (!failedMessage?._retryPayload) return;

    // Remove the failed bubble before re-dispatching
    queryClient.setQueryData(queryKey, (oldData) => {
      if (!oldData?.pages) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          messages: (page.messages || []).filter(
            (m) => m.tempId !== failedMessage.tempId
          ),
        })),
      };
    });

    return sendMutation.mutateAsync(failedMessage._retryPayload);
  };

  return {
    sendMessage: sendMutation.mutateAsync,
    isSending: sendMutation.isPending,
    retrySendMessage,
  };
}

export default useSendMessage;