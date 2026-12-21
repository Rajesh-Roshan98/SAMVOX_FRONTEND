/**
 * Dedicated IndexedDB Key Store for E2EE Identity Keys (Phase 1)
 * Stores non-extractable CryptoKey handles safely in IndexedDB (never localStorage/sessionStorage).
 * Maintains an in-memory cache of fetched peer public keys.
 */

const DB_NAME = "samvox_e2ee_keystore";
const DB_VERSION = 1;
const STORE_NAME = "identityKeys";

const peerPublicKeyCache = new Map();
const groupRoomKeyCache = new Map();

function openKeyDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB is unavailable."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "userId" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Failed to open E2EE keystore."));
  });
}

export const cryptoKeyStore = {
  async saveIdentityKey({ userId, privateKey, publicKey, publicKeySpki, keyVersion = 1 }) {
    if (!userId || !privateKey) return;
    const db = await openKeyDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put({
        userId: String(userId),
        privateKey,
        publicKey: publicKey || null,
        publicKeySpki: publicKeySpki || null,
        keyVersion,
        updatedAt: Date.now(),
      });
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  },

  async getIdentityKey(userId) {
    if (!userId) return null;
    const db = await openKeyDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(String(userId));
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  },

  async deleteIdentityKey(userId) {
    if (!userId) return;
    const db = await openKeyDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(String(userId));
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  },

  getCachedPeerPublicKey(userId, expectedVersion = null) {
    const entry = peerPublicKeyCache.get(String(userId)) || null;
    if (!entry) return null;
    if (expectedVersion && Number(entry.keyVersion) !== Number(expectedVersion)) {
      return null;
    }
    return entry;
  },

  setCachedPeerPublicKey(userId, entry) {
    if (!userId || !entry) return;
    peerPublicKeyCache.set(String(userId), entry);
  },

  clearPeerCache() {
    peerPublicKeyCache.clear();
  },

  getCachedGroupRoomKey(groupId, keyVersion) {
    if (!groupId || !keyVersion) return null;
    return groupRoomKeyCache.get(`${groupId}:${keyVersion}`) || null;
  },

  setCachedGroupRoomKey(groupId, keyVersion, roomKey) {
    if (!groupId || !keyVersion || !roomKey) return;
    groupRoomKeyCache.set(`${groupId}:${keyVersion}`, roomKey);
  },

  clearGroupKeyCache() {
    groupRoomKeyCache.clear();
  },
};

export default cryptoKeyStore;
