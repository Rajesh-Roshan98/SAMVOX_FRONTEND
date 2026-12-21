/**
 * Zero-Dependency Browser Web Crypto E2EE Service (Phase 1)
 * Uses built-in `window.crypto.subtle` ($0 cost, zero external packages):
 * - ECDH (P-256) keypair generation & shared secret derivation
 * - AES-GCM (256-bit) authenticated encryption with random 12-byte IVs
 * - PBKDF2 (SHA-256, 100,000 iterations) passphrase key-wrapping for Phase 3 backups
 */

const ECDH_ALGORITHM = { name: "ECDH", namedCurve: "P-256" };
const AES_ALGORITHM = "AES-GCM";
const AES_KEY_LENGTH = 256;
const IV_BYTE_LENGTH = 12;
const PBKDF2_ITERATIONS = 600000;

export function isE2EESupported() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.isSecureContext) &&
    Boolean(window.crypto?.subtle) &&
    typeof window.indexedDB !== "undefined"
  );
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Generates an ECDH P-256 keypair.
 * `privateKey` defaults to `extractable: false` for safe IndexedDB storage.
 */
export async function generateIdentityKeyPair({ extractable = false } = {}) {
  if (!isE2EESupported()) {
    throw new Error("Web Crypto API is unavailable in this context.");
  }
  return window.crypto.subtle.generateKey(
    ECDH_ALGORITHM,
    extractable,
    ["deriveKey", "deriveBits"]
  );
}

export async function exportPublicKeySpki(publicKey) {
  const spki = await window.crypto.subtle.exportKey("spki", publicKey);
  return arrayBufferToBase64(spki);
}

export async function importPublicKeySpki(spkiBase64) {
  const buffer = base64ToArrayBuffer(spkiBase64);
  return window.crypto.subtle.importKey(
    "spki",
    buffer,
    ECDH_ALGORITHM,
    true,
    []
  );
}

export async function deriveSharedAesKey(myPrivateKey, peerPublicKey) {
  return window.crypto.subtle.deriveKey(
    { name: "ECDH", public: peerPublicKey },
    myPrivateKey,
    { name: AES_ALGORITHM, length: AES_KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );
}

function encodeAad(aad) {
  if (!aad) return undefined;
  return new TextEncoder().encode(
    typeof aad === "string" ? aad : JSON.stringify(aad)
  );
}

export async function encryptText(plaintext, aesKey, aad = null) {
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_BYTE_LENGTH));
  const encoded = new TextEncoder().encode(String(plaintext ?? ""));
  const additionalData = encodeAad(aad);
  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    { name: AES_ALGORITHM, iv, ...(additionalData && { additionalData }) },
    aesKey,
    encoded
  );
  return {
    ciphertext: arrayBufferToBase64(ciphertextBuffer),
    iv: arrayBufferToBase64(iv.buffer),
  };
}

export async function decryptText(ciphertextBase64, ivBase64, aesKey, aad = null) {
  const ciphertext = base64ToArrayBuffer(ciphertextBase64);
  const iv = new Uint8Array(base64ToArrayBuffer(ivBase64));
  const additionalData = encodeAad(aad);
  const plaintextBuffer = await window.crypto.subtle.decrypt(
    { name: AES_ALGORITHM, iv, ...(additionalData && { additionalData }) },
    aesKey,
    ciphertext
  );
  return new TextDecoder().decode(plaintextBuffer);
}

/**
 * Derives an AES-GCM 256-bit wrapping key from a user passphrase (Phase 3 ready).
 */
export async function derivePassphraseKey(passphrase, saltBase64) {
  const salt = saltBase64
    ? new Uint8Array(base64ToArrayBuffer(saltBase64))
    : window.crypto.getRandomValues(new Uint8Array(16));

  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  const wrappingKey = await window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: AES_ALGORITHM, length: AES_KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );

  return {
    wrappingKey,
    salt: arrayBufferToBase64(salt.buffer),
  };
}

/**
 * Generates a fresh ECDH P-256 keypair temporarily with `extractable: true` solely
 * to export & wrap the private key with the user's passphrase, then immediately
 * re-imports the private key with `extractable: false` for safe IndexedDB storage.
 */
export async function createBackedUpKeyPair(
  passphrase,
  { minLength = 8, backupType = "password" } = {}
) {
  if (!isE2EESupported()) {
    throw new Error("Web Crypto API is unavailable in this context.");
  }
  if (!passphrase || passphrase.length < minLength) {
    throw new Error(`Secret must be at least ${minLength} characters.`);
  }

  const tempPair = await generateIdentityKeyPair({ extractable: true });
  const pkcs8Buffer = await window.crypto.subtle.exportKey("pkcs8", tempPair.privateKey);
  const publicKeySpki = await exportPublicKeySpki(tempPair.publicKey);
  const backup = await wrapPrivateKeyWithPassphrase(pkcs8Buffer, passphrase, { backupType });

  const nonExtractablePrivateKey = await window.crypto.subtle.importKey(
    "pkcs8",
    pkcs8Buffer,
    ECDH_ALGORITHM,
    false,
    ["deriveKey", "deriveBits"]
  );

  return {
    privateKey: nonExtractablePrivateKey,
    publicKey: tempPair.publicKey,
    publicKeySpki,
    backup,
  };
}

/**
 * Wraps raw PKCS8 private key bytes using PBKDF2 (SHA-256, 100k iterations) + AES-GCM 256-bit.
 * Returns only Base64 `{ salt, iv, ciphertext, version, backupType }` safe for server storage.
 */
export async function wrapPrivateKeyWithPassphrase(
  pkcs8Buffer,
  passphrase,
  { version = 1, backupType = "password" } = {}
) {
  const { wrappingKey, salt } = await derivePassphraseKey(passphrase);
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_BYTE_LENGTH));
  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    { name: AES_ALGORITHM, iv },
    wrappingKey,
    pkcs8Buffer
  );

  return {
    salt,
    iv: arrayBufferToBase64(iv.buffer),
    ciphertext: arrayBufferToBase64(ciphertextBuffer),
    version,
    backupType,
  };
}

/**
 * Unwraps a server-stored encrypted backup using the old secret, re-encrypts the same
 * PKCS8 private key bytes with a fresh random salt & IV using the new secret, and
 * returns the updated backup blob ready for `PUT /api/v1/users/me/key-backup`.
 */
export async function rewrapPrivateKeyBackup(
  backupBlob,
  oldSecret,
  newSecret,
  { backupType = "password" } = {}
) {
  if (!backupBlob?.salt || !backupBlob?.iv || !backupBlob?.ciphertext) {
    throw new Error("Invalid key backup data.");
  }
  if (!oldSecret || !newSecret) {
    throw new Error("Both old and new secrets are required.");
  }

  const { wrappingKey: oldKey } = await derivePassphraseKey(oldSecret, backupBlob.salt);
  const oldIv = new Uint8Array(base64ToArrayBuffer(backupBlob.iv));
  const oldCiphertext = base64ToArrayBuffer(backupBlob.ciphertext);

  const pkcs8Buffer = await window.crypto.subtle.decrypt(
    { name: AES_ALGORITHM, iv: oldIv },
    oldKey,
    oldCiphertext
  );

  return wrapPrivateKeyWithPassphrase(pkcs8Buffer, newSecret, {
    version: backupBlob.version || 1,
    backupType,
  });
}

/**
 * Unwraps a server-stored encrypted backup using the user's passphrase.
 * Imports the restored ECDH P-256 privateKey with `extractable: false`.
 * Throws a clear error if the passphrase is wrong or the backup is corrupted.
 */
export async function unwrapPrivateKeyWithPassphrase(backupBlob, passphrase) {
  if (!backupBlob?.salt || !backupBlob?.iv || !backupBlob?.ciphertext) {
    throw new Error("Invalid key backup data.");
  }
  if (!passphrase) {
    throw new Error("Recovery passphrase is required.");
  }

  try {
    const { wrappingKey } = await derivePassphraseKey(passphrase, backupBlob.salt);
    const iv = new Uint8Array(base64ToArrayBuffer(backupBlob.iv));
    const ciphertext = base64ToArrayBuffer(backupBlob.ciphertext);

    const pkcs8Buffer = await window.crypto.subtle.decrypt(
      { name: AES_ALGORITHM, iv },
      wrappingKey,
      ciphertext
    );

    const privateKey = await window.crypto.subtle.importKey(
      "pkcs8",
      pkcs8Buffer,
      ECDH_ALGORITHM,
      false,
      ["deriveKey", "deriveBits"]
    );

    return privateKey;
  } catch {
    throw new Error("Incorrect recovery passphrase or corrupted backup.");
  }
}

// ==========================================
// Group Room Key Helpers (E2EE Phase 4)
// ==========================================

/**
 * Generates a random 256-bit AES-GCM Group Room Key (exportable briefly in memory
 * so it can be wrapped individually for each group member).
 */
export async function generateGroupRoomKey() {
  if (!isE2EESupported()) {
    throw new Error("Web Crypto API is unavailable in this context.");
  }
  return window.crypto.subtle.generateKey(
    { name: AES_ALGORITHM, length: AES_KEY_LENGTH },
    true,
    ["encrypt", "decrypt"]
  );
}

/**
 * Wraps a Group Room Key for one member using pairwise ECDH shared secret + random 12-byte IV.
 */
export async function wrapRoomKeyForMember(roomKey, myPrivateKey, memberPublicKey) {
  const rawRoomKey = await window.crypto.subtle.exportKey("raw", roomKey);
  const sharedKey = await deriveSharedAesKey(myPrivateKey, memberPublicKey);
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_BYTE_LENGTH));
  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: AES_ALGORITHM, iv },
    sharedKey,
    rawRoomKey
  );
  return {
    encryptedKey: arrayBufferToBase64(encryptedBuffer),
    iv: arrayBufferToBase64(iv.buffer),
  };
}

/**
 * Unwraps a member's Group Room Key entry into a non-extractable AES-GCM 256-bit CryptoKey.
 */
export async function unwrapRoomKeyFromMember(wrappedEntry, myPrivateKey, wrappedByPublicKey) {
  const sharedKey = await deriveSharedAesKey(myPrivateKey, wrappedByPublicKey);
  const iv = new Uint8Array(base64ToArrayBuffer(wrappedEntry.iv));
  const encryptedKey = base64ToArrayBuffer(wrappedEntry.encryptedKey);
  const rawRoomKey = await window.crypto.subtle.decrypt(
    { name: AES_ALGORITHM, iv },
    sharedKey,
    encryptedKey
  );
  return window.crypto.subtle.importKey(
    "raw",
    rawRoomKey,
    { name: AES_ALGORITHM, length: AES_KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptGroupText(roomKey, plaintext) {
  return encryptText(plaintext, roomKey);
}

export async function decryptGroupText(roomKey, ciphertext, iv) {
  return decryptText(ciphertext, iv, roomKey);
}

// ==========================================
// Binary File / Media Encryption Helpers (E2EE Phase 5)
// ==========================================

/**
 * Encrypts a File or Blob strictly in browser memory with AES-GCM 256-bit and a random 12-byte IV.
 * Returns an `application/octet-stream` Blob suitable for Cloudinary `resource_type: "raw"`.
 */
export async function encryptFile(aesKey, file) {
  if (!isE2EESupported()) {
    throw new Error("Web Crypto API is unavailable in this context.");
  }
  const buffer = await file.arrayBuffer();
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_BYTE_LENGTH));
  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: AES_ALGORITHM, iv },
    aesKey,
    buffer
  );
  return {
    encryptedBlob: new Blob([encryptedBuffer], { type: "application/octet-stream" }),
    iv: arrayBufferToBase64(iv.buffer),
    originalMimeType: file.type || "application/octet-stream",
    originalFileName: file.name || "attachment",
    originalSize: file.size || 0,
  };
}

/**
 * Decrypts an encrypted binary ArrayBuffer into a temporary Object URL (Blob URL).
 * Caller MUST call `URL.revokeObjectURL(url)` on unmount to prevent memory leaks.
 */
export async function decryptFileToBlobUrl(
  aesKey,
  encryptedArrayBuffer,
  ivBase64,
  originalMimeType = "application/octet-stream"
) {
  const iv = new Uint8Array(base64ToArrayBuffer(ivBase64));
  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: AES_ALGORITHM, iv },
    aesKey,
    encryptedArrayBuffer
  );
  const blob = new Blob([decryptedBuffer], { type: originalMimeType });
  return URL.createObjectURL(blob);
}
