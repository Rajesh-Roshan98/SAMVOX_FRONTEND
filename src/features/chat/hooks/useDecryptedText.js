import { useState, useEffect } from "react";
import { decryptDirectMessage } from "@/services/crypto/e2eeMessageHelper";
import { decryptGroupMessage } from "@/services/crypto/e2eeGroupHelper";

/**
 * React hook that safely decrypts either a 1-to-1 or Group E2EE message
 * (or passes plaintext straight through).
 */
export function useDecryptedText(
  message,
  currentUserId,
  peerUserId,
  fallbackLabel = "Encrypted message",
  { isGroupChat = false, groupId = null } = {}
) {
  const isEncrypted = Boolean(message?.isEncrypted) && !message?.deletedForEveryone;
  const hasInlinePlaintext = Boolean(message?._localPlaintext);
  const initialValue = !message
    ? ""
    : message.deletedForEveryone
    ? message.content || "This message was deleted"
    : !isEncrypted
    ? message.content || ""
    : hasInlinePlaintext
    ? message._localPlaintext
    : fallbackLabel;

  const [text, setText] = useState(initialValue);

  useEffect(() => {
    let cancelled = false;

    if (!message || message.deletedForEveryone || !isEncrypted || hasInlinePlaintext) {
      return undefined;
    }

    const promise = isGroupChat
      ? decryptGroupMessage({
          message,
          groupId: groupId || message.targetId,
          currentUserId,
        })
      : decryptDirectMessage({ message, currentUserId, peerUserId });

    promise.then((resolved) => {
      if (!cancelled) {
        setText(resolved || fallbackLabel);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    message,
    isEncrypted,
    hasInlinePlaintext,
    currentUserId,
    peerUserId,
    isGroupChat,
    groupId,
    fallbackLabel,
  ]);

  if (!message || message.deletedForEveryone || !isEncrypted || hasInlinePlaintext) {
    return { text: initialValue, isEncrypted };
  }

  return { text, isEncrypted };
}

export default useDecryptedText;
