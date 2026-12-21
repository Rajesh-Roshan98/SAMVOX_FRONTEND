/**
 * Group Chat E2EE Room Key Helper (Phase 4)
 * Handles generating/rotating AES-GCM 256-bit room keys, wrapping per member via ECDH P-256,
 * caching unwrapped room keys in memory, and encrypting/decrypting group text messages.
 */

import { userApi } from "@/features/user/api/userApi";
import { groupApi } from "@/features/group/api/groupApi";
import { cryptoKeyStore } from "./cryptoKeyStore";
import {
  isE2EESupported,
  importPublicKeySpki,
  generateGroupRoomKey,
  wrapRoomKeyForMember,
  unwrapRoomKeyFromMember,
  encryptGroupText,
  decryptGroupText,
} from "./e2eeService";

const FALLBACK_DECRYPT_FAILED = "Encrypted message — key unavailable";

async function fetchMemberPublicKey(userId) {
  const cached = cryptoKeyStore.getCachedPeerPublicKey(userId);
  if (cached?.cryptoKey) return cached.cryptoKey;

  const res = await userApi.getPublicKey(userId);
  const data = res?.data ?? res;
  if (!data?.publicKey) return null;

  const cryptoKey = await importPublicKeySpki(data.publicKey);
  cryptoKeyStore.setCachedPeerPublicKey(userId, {
    publicKeySpki: data.publicKey,
    keyVersion: data.keyVersion || 1,
    cryptoKey,
  });
  return cryptoKey;
}

/**
 * Generates a fresh Group Room Key, wraps it for every member in `memberIds`
 * (including the creator/rotator), and publishes via PUT /api/v1/groups/:groupId/keys.
 * Returns null safely if any member lacks a publicKey so callers can fall back cleanly.
 */
export async function setupOrRotateGroupKeys({
  groupId,
  currentUserId,
  memberIds = [],
  keyVersion = 1,
}) {
  if (!isE2EESupported() || !groupId || !currentUserId || memberIds.length === 0) {
    return null;
  }

  try {
    const identity = await cryptoKeyStore.getIdentityKey(currentUserId);
    if (!identity?.privateKey) return null;

    const uniqueIds = Array.from(new Set([String(currentUserId), ...memberIds.map(String)]));
    const roomKey = await generateGroupRoomKey();
    const wrappedKeys = [];

    for (const memberId of uniqueIds) {
      const memberPub = await fetchMemberPublicKey(memberId);
      if (!memberPub) {
        return null; // Member has no E2EE key yet — skip enabling/rotating blindly
      }
      const { encryptedKey, iv } = await wrapRoomKeyForMember(
        roomKey,
        identity.privateKey,
        memberPub
      );
      wrappedKeys.push({ userId: memberId, encryptedKey, iv });
    }

    const result = await groupApi.saveGroupKeys(groupId, {
      keyVersion,
      keys: wrappedKeys,
    });
    cryptoKeyStore.setCachedGroupRoomKey(groupId, keyVersion, roomKey);
    return result;
  } catch (err) {
    console.warn("[E2EE] Group key setup/rotation skipped:", err?.message || err);
    return null;
  }
}

export async function getGroupRoomKey({ groupId, currentUserId, keyVersion }) {
  if (!isE2EESupported() || !groupId || !currentUserId || !keyVersion) {
    return null;
  }

  const cached = cryptoKeyStore.getCachedGroupRoomKey(groupId, keyVersion);
  if (cached) return cached;

  try {
    const identity = await cryptoKeyStore.getIdentityKey(currentUserId);
    if (!identity?.privateKey) return null;

    const res = await groupApi.getGroupKeys(groupId);
    const data = res?.data ?? res;
    const entry = (data?.keys || []).find((k) => Number(k.version) === Number(keyVersion));
    if (!entry || !entry.wrappedBy) return null;

    const wrappedByPub = await fetchMemberPublicKey(entry.wrappedBy);
    if (!wrappedByPub) return null;

    const roomKey = await unwrapRoomKeyFromMember(entry, identity.privateKey, wrappedByPub);
    cryptoKeyStore.setCachedGroupRoomKey(groupId, keyVersion, roomKey);
    return roomKey;
  } catch {
    return null;
  }
}

export async function tryEncryptGroupText({
  groupId,
  currentUserId,
  keyVersion = 1,
  plaintext,
}) {
  if (!isE2EESupported() || !groupId || !currentUserId || !plaintext) {
    return null;
  }

  try {
    const roomKey = await getGroupRoomKey({ groupId, currentUserId, keyVersion });
    if (!roomKey) return null;

    const { ciphertext, iv } = await encryptGroupText(roomKey, plaintext);
    return {
      isEncrypted: true,
      encryptionVersion: 1,
      ciphertext,
      iv,
      content: "",
      senderKeyId: keyVersion,
    };
  } catch (err) {
    console.error("[E2EE] Group message encryption failed:", err?.message || err);
    throw new Error("Could not encrypt group message. Please try again.", { cause: err });
  }
}

export async function decryptGroupMessage({ message, groupId, currentUserId }) {
  if (!message) return "";
  if (message.deletedForEveryone) return message.content || "This message was deleted";
  if (!message.isEncrypted) return message.content || "";
  if (message._localPlaintext) return message._localPlaintext;

  const keyVersion = message.senderKeyId || 1;
  if (!message.ciphertext || !message.iv || !groupId || !currentUserId) {
    return FALLBACK_DECRYPT_FAILED;
  }

  try {
    const roomKey = await getGroupRoomKey({ groupId, currentUserId, keyVersion });
    if (!roomKey) return FALLBACK_DECRYPT_FAILED;
    return await decryptGroupText(roomKey, message.ciphertext, message.iv);
  } catch {
    return FALLBACK_DECRYPT_FAILED;
  }
}
