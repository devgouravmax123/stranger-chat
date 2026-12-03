import { BACKEND_URL } from "./api-config";

import type {
  E2EEMediaType,
  E2EEMediaEnvelope,
  E2EEMediaV2Envelope,
} from "./crypto";
import {
  arrayBufferToBase64,
  encryptMediaBlobToBinary,
  decryptMediaRawBytes,
} from "./crypto";

export interface PresignedUploadResponse {
  mediaId: string;
  storageKey: string;
  uploadUrl: string;
  expiresIn: number;
}

export interface PresignedDownloadResponse {
  downloadUrl: string;
  expiresIn: number;
}

class MediaDownloadError extends Error {}

export function mediaFailureText(type: E2EEMediaType, error?: unknown): string {
  const attachment = type === "image" ? "photo" : "voice message";
  return error instanceof MediaDownloadError
    ? `Unable to download this ${attachment}. Reload the page to retry.`
    : `Unable to decrypt this ${attachment}`;
}

/**
 * Reads the current session token and userId from browser storage.
 */
function getActiveAuth(overrideToken?: string): { token: string | null; userId: string | null } {
  if (overrideToken) {
    return { token: overrideToken, userId: null };
  }
  if (typeof window === "undefined") {
    return { token: null, userId: null };
  }
  const token =
    localStorage.getItem("sc_auth_token") ||
    sessionStorage.getItem("sc_session_token") ||
    localStorage.getItem("sc_session_token");
  const userId =
    localStorage.getItem("sc_auth_user_id") ||
    localStorage.getItem("sc_last_user_id") ||
    sessionStorage.getItem("sc_user_id") ||
    sessionStorage.getItem("sc_session_user_id");
  return { token, userId };
}

/**
 * Prepares an encrypted photo or voice note for sending.
 * 1. Encrypts blob locally with AES-256-GCM + Media AAD to binary ArrayBuffer.
 * 2. Authenticates with NestJS backend via session token and requests presigned PUT URL.
 * 3. Uploads raw encrypted binary directly to B2 via HTTP PUT.
 * 4. Verifies PUT 200 OK.
 * 5. Returns a reference envelope, or an inline encrypted envelope for local development.
 */
export async function prepareEncryptedMedia(
  blob: Blob,
  chatId: string,
  senderId: string,
  peerPublicKey: string,
  type: E2EEMediaType,
  authToken?: string
): Promise<{ envelope: E2EEMediaV2Envelope | E2EEMediaEnvelope }> {
  // 1. Resolve session token
  const auth = getActiveAuth(authToken);
  if (!auth.token) {
    throw new Error("[MediaUploader] Missing authentication session token.");
  }

  // 2. Encrypt locally - server and B2 never see plaintext
  const encrypted = await encryptMediaBlobToBinary(
    blob,
    chatId,
    senderId,
    peerPublicKey,
    type
  );

  // 3. Request presigned upload URL from backend
  const presignRes = await fetch(`${BACKEND_URL}/media/presigned-upload`, {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${auth.token}`,
    },
    body: JSON.stringify({
      chatId,
      mediaType: type,
      mimeType: encrypted.mime,
      fileSize: encrypted.fileSize,
      iv: encrypted.iv,
    }),
  });

  if (!presignRes.ok) {
    if (presignRes.status === 503) {
      const response = await presignRes.json().catch(() => null);
      if (response?.code === "MEDIA_STORAGE_NOT_CONFIGURED") {
        return {
          envelope: {
            e2ee: true,
            v: 1,
            type,
            mime: encrypted.mime,
            iv: encrypted.iv,
            ct: arrayBufferToBase64(encrypted.rawEncryptedBytes),
          },
        };
      }
      throw new Error("Media storage is unavailable.");
    }
    throw new Error("Chirp could not prepare the upload. Please try again.");
  }

  const presignData: PresignedUploadResponse = await presignRes.json();
  if (!presignData?.uploadUrl || !presignData?.mediaId || !presignData?.storageKey) {
    throw new Error("[MediaUploader] Invalid presigned upload response from server.");
  }

  // 4. PUT raw encrypted binary directly to B2
  const putRes = await fetch(presignData.uploadUrl, {
    method: "PUT",
    signal: AbortSignal.timeout(30000),
    headers: {
      "Content-Type": encrypted.mime,
    },
    body: encrypted.rawEncryptedBytes,
  });

  if (!putRes.ok) {
    throw new Error("The media upload failed. Please try again.");
  }

  // 5. Construct and return verified v2 envelope
  const envelope: E2EEMediaV2Envelope = {
    e2ee: true,
    v: 2,
    type,
    mediaId: presignData.mediaId,
    storageKey: presignData.storageKey,
    mime: encrypted.mime,
    iv: encrypted.iv,
    fileSize: encrypted.fileSize,
  };

  return { envelope };
}

/**
 * Downloads and decrypts an encrypted media object from Backblaze B2:
 * 1. Requests presigned GET download URL from NestJS backend using session token.
 * 2. Fetches raw encrypted binary from B2 presigned URL.
 * 3. Decrypts locally using AES-256-GCM + Media AAD with derived conversation shared key.
 * 4. Returns reconstituted plaintext Blob.
 */
export async function downloadAndDecryptMediaFromB2(
  envelope: E2EEMediaV2Envelope,
  chatId: string,
  senderId: string,
  peerPublicKey: string,
  authToken?: string
): Promise<Blob> {
  const rawEncryptedBytes = await downloadEncryptedMediaFromB2(envelope.mediaId, authToken);
  return decryptMediaRawBytes(
    rawEncryptedBytes,
    envelope.iv,
    envelope.mime,
    envelope.type,
    chatId,
    senderId,
    peerPublicKey
  );
}

async function downloadEncryptedMediaFromB2(mediaId: string, authToken?: string): Promise<ArrayBuffer> {
  // 1. Resolve session token
  const auth = getActiveAuth(authToken);
  if (!auth.token) {
    throw new MediaDownloadError("[MediaUploader] Missing authentication session token.");
  }

  // 2. Request presigned download URL
  const presignRes = await fetch(
    `${BACKEND_URL}/media/presigned-download/${encodeURIComponent(mediaId)}`,
    {
      method: "GET",
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
    }
  ).catch((cause) => {
    throw new MediaDownloadError("[MediaUploader] Could not contact the media API.", { cause });
  });

  if (!presignRes.ok) {
    throw new MediaDownloadError(
      `[MediaUploader] Presigned download request failed (HTTP ${presignRes.status}).`
    );
  }

  const presignData: PresignedDownloadResponse | null = await presignRes.json().catch(() => null);
  if (!presignData?.downloadUrl) {
    throw new MediaDownloadError("[MediaUploader] Invalid presigned download response from server.");
  }

  // 3. Download encrypted binary from B2
  const getRes = await fetch(presignData.downloadUrl, { signal: AbortSignal.timeout(30000) }).catch((cause) => {
    throw new MediaDownloadError("[MediaUploader] Browser could not reach Backblaze B2. Check connectivity and bucket CORS.", { cause });
  });
  if (!getRes.ok) {
    throw new MediaDownloadError(
      `[MediaUploader] Direct B2 download failed with HTTP status ${getRes.status}.`
    );
  }

  return getRes.arrayBuffer().catch((cause) => {
    throw new MediaDownloadError("[MediaUploader] Could not read the encrypted attachment.", { cause });
  });
}
