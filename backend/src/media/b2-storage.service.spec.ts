import { afterEach, expect, it, vi } from 'vitest';
import { B2StorageService } from './b2-storage.service.js';

afterEach(() => vi.unstubAllEnvs());

it('signs browser upload and download URLs without optional S3 checksum parameters', async () => {
  vi.stubEnv('B2_ENDPOINT', 'https://s3.us-west-004.backblazeb2.com');
  vi.stubEnv('B2_REGION', 'us-west-004');
  vi.stubEnv('B2_ACCESS_KEY_ID', 'test-key');
  vi.stubEnv('B2_SECRET_ACCESS_KEY', 'test-secret');
  vi.stubEnv('B2_BUCKET_NAME', 'test-bucket');

  const storage = new B2StorageService();
  const key = 'media/chat/attachment.bin';
  const [upload, download] = await Promise.all([
    storage.getPresignedUploadUrl(key, 'image/png'),
    storage.getPresignedDownloadUrl(key),
  ]);

  for (const signedUrl of [upload, download]) {
    const url = new URL(signedUrl);
    expect(url.pathname).toBe(`/test-bucket/${key}`);
    expect(url.searchParams.has('X-Amz-Signature')).toBe(true);
    expect([...url.searchParams.keys()].some((name) => name.toLowerCase().includes('checksum'))).toBe(false);
  }
});
