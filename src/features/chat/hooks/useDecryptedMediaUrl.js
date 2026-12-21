import { useState, useEffect } from "react";
import { cryptoKeyStore } from "@/services/crypto/cryptoKeyStore";
import { userApi } from "@/features/user/api/userApi";
import {
  isE2EESupported,
  importPublicKeySpki,
  deriveSharedAesKey,
  decryptFileToBlobUrl,
} from "@/services/crypto/e2eeService";
import { getGroupRoomKey } from "@/services/crypto/e2eeGroupHelper";

async function resolveAesKey({ currentUserId, peerUserId, isGroupChat, groupId, keyVersion }) {
  if (!isE2EESupported() || !currentUserId) return null;

  if (isGroupChat) {
    return getGroupRoomKey({ groupId, currentUserId, keyVersion: keyVersion || 1 });
  }

  if (!peerUserId) return null;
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

  return deriveSharedAesKey(identity.privateKey, peerEntry.cryptoKey);
}

/**
 * Fetches and decrypts an E2EE `resource_type: "raw"` attachment into a temporary Blob URL.
 * Automatically calls `URL.revokeObjectURL` on unmount/change to prevent browser RAM leaks.
 */
export function useDecryptedMediaUrl({
  url,
  iv,
  mimeType,
  isEncrypted,
  currentUserId,
  peerUserId,
  isGroupChat = false,
  groupId = null,
  keyVersion = 1,
}) {
  const needsDecrypt = Boolean(isEncrypted && iv && url);
  const [state, setState] = useState({
    resolvedUrl: null,
    error: false,
    isDecrypting: needsDecrypt,
  });

  useEffect(() => {
    if (!needsDecrypt) {
      return undefined;
    }

    let cancelled = false;
    let objectUrl = null;

    (async () => {
      try {
        const aesKey = await resolveAesKey({
          currentUserId,
          peerUserId,
          isGroupChat,
          groupId,
          keyVersion,
        });
        if (!aesKey) throw new Error("Key unavailable");

        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch encrypted media");
        const buffer = await response.arrayBuffer();

        objectUrl = await decryptFileToBlobUrl(
          aesKey,
          buffer,
          iv,
          mimeType || "application/octet-stream"
        );

        if (!cancelled) {
          setState({ resolvedUrl: objectUrl, error: false, isDecrypting: false });
        } else {
          URL.revokeObjectURL(objectUrl);
          objectUrl = null;
        }
      } catch {
        if (!cancelled) {
          setState({ resolvedUrl: null, error: true, isDecrypting: false });
        }
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [needsDecrypt, url, iv, mimeType, currentUserId, peerUserId, isGroupChat, groupId, keyVersion]);

  if (!needsDecrypt) {
    return { resolvedUrl: url || null, error: false, isDecrypting: false };
  }

  return state;
}

export default useDecryptedMediaUrl;
