/**
 * 1-to-1 Direct Message E2EE Helper (Phase 2)
 * Handles peer public-key lookup (with in-memory caching), ECDH AES-GCM key derivation,
 * encryption for outgoing direct text messages, and safe decryption with graceful fallbacks.
 */

import { userApi } from "@/features/user/api/userApi";
import { cryptoKeyStore } from "./cryptoKeyStore";
import {
  isE2EESupported,
  importPublicKeySpki,
  deriveSharedAesKey,
  encryptText,
  decryptText,
} from "./e2eeService";

const FALLBACK_DECRYPT_FAILED = "Encrypted message — key unavailable";

async function getPeerPublicKeyEntry(peerUserId, expectedVersion = null) {
  if (!peerUserId) return null;

  const cached = cryptoKeyStore.getCachedPeerPublicKey(peerUserId, expectedVersion);
  if (cached?.cryptoKey) {
    return cached;
  }

  const res = await userApi.getPublicKey(peerUserId);
  const data = res?.data || res;
  const spki = data?.publicKey || null;
  const keyVersion = data?.keyVersion || 1;

  if (!spki) {
    return null;
  }

  const cryptoKey = await importPublicKeySpki(spki);
  const entry = { publicKeySpki: spki, keyVersion, cryptoKey };
  cryptoKeyStore.setCachedPeerPublicKey(peerUserId, entry);
  return entry;
}

/**
 * Encrypts a 1-to-1 plaintext message if both sender and recipient have keys.
 * Returns null if encryption is unavailable (caller safely falls back to plaintext).
 */
export async function tryEncryptDirectText({ currentUserId, peerUserId, plaintext }) {
  if (!isE2EESupported() || !currentUserId || !peerUserId || !plaintext) {
    return null;
  }

  try {
    const identity = await cryptoKeyStore.getIdentityKey(currentUserId);
    if (!identity?.privateKey) return null;

    const peerEntry = await getPeerPublicKeyEntry(peerUserId);
    if (!peerEntry?.cryptoKey) return null;

    const sharedKey = await deriveSharedAesKey(identity.privateKey, peerEntry.cryptoKey);
    const aad = { senderId: String(currentUserId), peerId: String(peerUserId), keyVersion: identity.keyVersion || 1 };
    const { ciphertext, iv } = await encryptText(plaintext, sharedKey, aad);

    return {
      isEncrypted: true,
      encryptionVersion: 1,
      ciphertext,
      iv,
      content: "",
      senderKeyId: identity.keyVersion || 1,
    };
  } catch (err) {
    console.error("[E2EE] Outgoing encryption failed:", err?.message || err);
    throw new Error("Could not encrypt message. Please try again.", { cause: err });
  }
}

/**
 * Decrypts a single 1-to-1 message object.
 * Never throws or exposes raw Base64 ciphertext to the UI.
 */
export async function decryptDirectMessage({ message, currentUserId, peerUserId }) {
  if (!message) return "";
  if (message.deletedForEveryone) return message.content || "This message was deleted";
  if (!message.isEncrypted) return message.content || "";
  if (message._localPlaintext) return message._localPlaintext;

  if (!message.ciphertext || !message.iv || !isE2EESupported() || !currentUserId || !peerUserId) {
    return FALLBACK_DECRYPT_FAILED;
  }

  try {
    const identity = await cryptoKeyStore.getIdentityKey(currentUserId);
    if (!identity?.privateKey) return FALLBACK_DECRYPT_FAILED;

    const peerEntry = await getPeerPublicKeyEntry(peerUserId);
    if (!peerEntry?.cryptoKey) return FALLBACK_DECRYPT_FAILED;

    const sharedKey = await deriveSharedAesKey(identity.privateKey, peerEntry.cryptoKey);
    return await decryptText(message.ciphertext, message.iv, sharedKey);
  } catch {
    return FALLBACK_DECRYPT_FAILED;
  }
}
