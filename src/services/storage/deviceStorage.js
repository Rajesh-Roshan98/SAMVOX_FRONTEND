/**
 * Hardware Identity & Device Metadata Storage Adapter
 * Supplies RFC4122 v4 UUIDs for backend x-device-id headers and session tracking.
 */

import { localStorageService, STORAGE_KEYS } from "./localStorage";
import { APP_CONSTANTS } from "@/constants/appConstants";

/**
 * Cryptographically generates an RFC4122 v4 UUID with fallback for older environments.
 * @returns {string}
 */
function generateUUID() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  
  // RFC4122 v4 math-based fallback
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Inspects navigator attributes to construct a human-readable device name.
 * Format: "{Browser} on {Operating System}"
 * @returns {string}
 */
function resolveDeviceName() {
  if (typeof navigator === "undefined") {
    return APP_CONSTANTS.SESSION.DEFAULT_DEVICE_NAME;
  }

  const userAgent = navigator.userAgent || "";
  let os = "Unknown OS";
  let browser = "Web Browser";

  // Operating System Resolution
  if (/Windows/i.test(userAgent)) os = "Windows";
  else if (/Macintosh|Mac OS X/i.test(userAgent)) os = "macOS";
  else if (/Linux/i.test(userAgent)) os = "Linux";
  else if (/Android/i.test(userAgent)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(userAgent)) os = "iOS";

  // Browser Engine Resolution
  if (/Edg\//i.test(userAgent)) browser = "Edge";
  else if (/Chrome\//i.test(userAgent) && !/Edg\//i.test(userAgent)) browser = "Chrome";
  else if (/Safari\//i.test(userAgent) && !/Chrome\//i.test(userAgent)) browser = "Safari";
  else if (/Firefox\//i.test(userAgent)) browser = "Firefox";

  return `${browser} on ${os}`;
}

export const deviceStorage = {
  /**
   * Retrieves the persistent hardware UUID or creates, stores, and returns a new one.
   * Satisfies the backend requestContextMiddleware requirement for x-device-id.
   * @returns {string}
   */
  getOrCreateDeviceId() {
    let deviceId = localStorageService.getItem(STORAGE_KEYS.DEVICE_ID);

    if (!deviceId || typeof deviceId !== "string" || deviceId.trim().length === 0) {
      deviceId = generateUUID();
      localStorageService.setItem(STORAGE_KEYS.DEVICE_ID, deviceId);
    }

    return deviceId;
  },

  setDeviceId(deviceId) {
    if (deviceId && typeof deviceId === "string" && deviceId.trim().length > 0) {
      localStorageService.setItem(STORAGE_KEYS.DEVICE_ID, deviceId.trim());
    }
  },

  /**
   * Retrieves the cached client device name or resolves, stores, and returns a new label.
   * Satisfies the backend session tracking header x-device-name.
   * @returns {string}
   */
  getOrCreateDeviceName() {
    let deviceName = localStorageService.getItem(STORAGE_KEYS.DEVICE_NAME);

    if (!deviceName || typeof deviceName !== "string" || deviceName.trim().length === 0) {
      deviceName = resolveDeviceName();
      localStorageService.setItem(STORAGE_KEYS.DEVICE_NAME, deviceName);
    }

    return deviceName;
  },

  /**
   * Returns a complete payload matching the backend session initialization DTO.
   * @returns {{ deviceId: string, deviceName: string }}
   */
  getDevicePayload() {
    return {
      deviceId: this.getOrCreateDeviceId(),
      deviceName: this.getOrCreateDeviceName(),
    };
  },
};