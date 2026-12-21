/**
 * Dedicated Multipart Media Streaming Adapter
 * Enforces exact Multer keys and supports upload progress monitoring.
 */

import { apiClient } from "./apiClient";
import { API_ENDPOINTS, API_TIMEOUTS } from "@/constants/apiConstants";
import { APP_CONSTANTS } from "@/constants/appConstants";

/**
 * Standard upload config generator incorporating upload timeout and onUploadProgress calculation
 * @param {Function} [onProgress] - Optional callback receiving whole number integer (0 - 100)
 * @returns {Record<string, any>}
 */
const createUploadConfig = (onProgress) => ({
  timeout: API_TIMEOUTS.UPLOAD,
  headers: {
    "Content-Type": undefined,
  },
  onUploadProgress: (progressEvent) => {
    if (onProgress && progressEvent.total) {
      const percentCompleted = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total
      );
      onProgress(percentCompleted);
    }
  },
});

export const uploadApi = {
  /**
   * Upload User Avatar (Profile Picture)
   * Multer Key: 'avatar' | Max Size: 5MB
   * @param {File|Blob} file
   * @param {Function} [onProgress]
   */
  async uploadAvatar(file, onProgress) {
    const formData = new FormData();
    formData.append("avatar", file);

    return apiClient.post(
      API_ENDPOINTS.UPLOADS.AVATAR,
      formData,
      createUploadConfig(onProgress)
    );
  },

  /**
   * Upload Profile Cover Banner
   * Multer Key: 'coverImage' | Max Size: 8MB
   * @param {File|Blob} file
   * @param {Function} [onProgress]
   */
  async uploadCover(file, onProgress) {
    const formData = new FormData();
    formData.append("coverImage", file);

    return apiClient.post(
      API_ENDPOINTS.UPLOADS.COVER,
      formData,
      createUploadConfig(onProgress)
    );
  },

  /**
   * Upload Single Chat Image or Video
   * Multer Key: 'media' | Max Size: 10MB (Images) / 50MB (Video)
   * @param {File|Blob} file
   * @param {Function} [onProgress]
   */
  async uploadChatMedia(file, onProgress) {
    const formData = new FormData();
    formData.append("media", file);

    return apiClient.post(
      API_ENDPOINTS.UPLOADS.CHAT_MEDIA,
      formData,
      createUploadConfig(onProgress)
    );
  },

  /**
   * Upload Recorded Audio Voice Note
   * Multer Key: 'voiceNote' | Max Size: 10MB
   * @param {Blob} audioBlob
   * @param {Function} [onProgress]
   */
  async uploadVoice(audioBlob, onProgress) {
    const formData = new FormData();
    const ext = audioBlob?.type?.includes("ogg") ? "ogg" : "webm";
    const filename = audioBlob?.name || `voice_${Date.now()}.${ext}`;
    formData.append("voiceNote", audioBlob, filename);

    return apiClient.post(
      API_ENDPOINTS.UPLOADS.VOICE,
      formData,
      createUploadConfig(onProgress)
    );
  },

  /**
   * Upload Document Attachment (PDF, DOCX, ZIP)
   * Multer Key: 'document' | Max Size: 25MB
   * @param {File} file
   * @param {Function} [onProgress]
   */
  async uploadDocument(file, onProgress) {
    const formData = new FormData();
    formData.append("document", file);

    return apiClient.post(
      API_ENDPOINTS.UPLOADS.ATTACHMENT,
      formData,
      createUploadConfig(onProgress)
    );
  },

  /**
   * Upload Group Community Icon
   * Multer Key: 'groupIcon' | Max Size: 5MB
   * Route: POST /api/v1/uploads/group-avatar/:groupId
   * @param {string} groupId
   * @param {File|Blob} file
   * @param {Function} [onProgress]
   */
  async uploadGroupIcon(groupId, file, onProgress) {
    const formData = new FormData();
    formData.append("groupIcon", file);
    formData.append("groupId", groupId);

    return apiClient.post(
      API_ENDPOINTS.UPLOADS.GROUP_AVATAR(groupId),
      formData,
      createUploadConfig(onProgress)
    );
  },

  /**
   * Bulk Multiple File Upload for Chat (up to 10 files)
   * Multer Key: 'mediaFiles' | Max Files: 10
   * @param {File[]} filesArray
   * @param {Function} [onProgress]
   */
  async uploadMultipleMedia(filesArray, onProgress) {
    if (filesArray.length > APP_CONSTANTS.UPLOADS.MAX_MULTIPLE_FILES_COUNT) {
      throw new Error(
        `Cannot upload more than ${APP_CONSTANTS.UPLOADS.MAX_MULTIPLE_FILES_COUNT} files simultaneously.`
      );
    }

    const formData = new FormData();
    filesArray.forEach((file) => {
      formData.append("mediaFiles", file);
    });

    return apiClient.post(
      API_ENDPOINTS.UPLOADS.MULTIPLE,
      formData,
      createUploadConfig(onProgress)
    );
  },

  /**
   * Upload E2EE Encrypted Binary Media Payload (Phase 5)
   * Cloudinary receives only unreadable `application/octet-stream` bytes (resource_type: "raw").
   * @param {Blob} encryptedBlob
   * @param {Function} [onProgress]
   */
  async uploadEncryptedMedia(encryptedBlob, onProgress) {
    const formData = new FormData();
    formData.append("media", encryptedBlob, `enc-${Date.now()}.bin`);

    return apiClient.post(
      "/uploads/encrypted-media",
      formData,
      createUploadConfig(onProgress)
    );
  },
};