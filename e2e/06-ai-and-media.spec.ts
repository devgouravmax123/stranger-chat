import { test, expect } from '@playwright/test';
import { completeProfileSetup } from './helpers/test-utils';

test.describe('G & H. AI Suggestions, Media Attachments & Voice Recorder', () => {
  test('should display AI suggestions and media controls', async ({ browser }) => {
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();
    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    // Mock AI conversation suggestions endpoint in contextA to ensure 100% deterministic test without external API hits
    await pageA.route('**/ai/conversation-suggestions', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          suggestions: [
            'What is your favorite hobby to unwind?',
            'Have you traveled anywhere exciting lately?',
            'What kind of music do you listen to?',
          ],
        }),
      });
    });

    await pageA.goto('/');
    await pageB.goto('/');

    await completeProfileSetup(pageA);
    await completeProfileSetup(pageB);

    // Match both users
    await pageA.getByRole('button', { name: 'Find a Stranger' }).click();
    await pageB.getByRole('button', { name: 'Find a Stranger' }).click();

    await expect(pageA.getByRole('button', { name: 'End Chat' })).toBeVisible({ timeout: 15000 });

    // Send 3 messages to establish necessary conversational context for AI suggestions
    const inputA = pageA.getByPlaceholder('Type a message...');
    await inputA.fill('Hello!');
    await pageA.getByRole('button', { name: 'Send' }).click();

    const inputB = pageB.getByPlaceholder('Type a message...');
    await inputB.fill('Hey there!');
    await pageB.getByRole('button', { name: 'Send' }).click();

    await inputA.fill('How is your day going?');
    await pageA.getByRole('button', { name: 'Send' }).click();

    // Wait for all 3 messages to be fully rendered in User A's chat
    await expect(pageA.getByText('Hello!')).toBeVisible();
    await expect(pageA.getByText('Hey there!')).toBeVisible();
    await expect(pageA.getByText('How is your day going?')).toBeVisible();

    // 1. AI Suggestions: Click "Refresh ideas" button
    const aiBtn = pageA.locator('button:has-text("Refresh ideas")');
    await expect(aiBtn).toBeVisible({ timeout: 10000 });
    await aiBtn.click();

    // Verify suggestions are populated
    await expect(pageA.getByText('What is your favorite hobby to unwind?')).toBeVisible({ timeout: 10000 });
    await expect(pageA.getByText('Have you traveled anywhere exciting lately?')).toBeVisible();
    await expect(pageA.getByText('What kind of music do you listen to?')).toBeVisible();

    // Clicking a suggestion fills it into the message input
    await pageA.getByText('What is your favorite hobby to unwind?').click();
    await expect(inputA).toHaveValue('What is your favorite hobby to unwind?');

    // 2. Media: Verify Photo Attach Button & Hidden Input
    const photoBtn = pageA.getByRole('button', { name: 'Attach media' });
    await expect(photoBtn).toBeVisible();

    // 3. Voice Recorder: Verify Mic Button is rendered
    await inputA.clear();
    const micBtn = pageA.getByRole('button', { name: 'Record voice message' });
    await expect(micBtn).toBeVisible();

    await contextA.close();
    await contextB.close();
  });

  test('should retry a failed photo upload and deliver an encrypted photo and voice note', async ({ browser, browserName }) => {
    const storageUrl = process.env.CHIRP_TEST_STORAGE_URL;
    test.skip(!storageUrl || browserName === 'webkit', 'Requires the test storage endpoint and microphone emulation');

    const contextA = await browser.newContext();
    const contextB = await browser.newContext();
    const objects = new Map<string, Buffer>();
    const diagnostics: string[] = [];
    let rejectUpload = true;
    let rejectDownload = true;
    const photo = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jXioAAAAASUVORK5CYII=',
      'base64',
    );
    try {
      for (const context of [contextA, contextB]) {
        await context.route(`${storageUrl}/**`, async (route) => {
          const request = route.request();
          const url = new URL(request.url());
          const path = url.pathname;
          const headers = {
            'access-control-allow-origin': '*',
            'access-control-allow-methods': 'GET, PUT, OPTIONS',
            'access-control-allow-headers': '*',
          };
          if (request.method() === 'OPTIONS') {
            await route.fulfill({ status: 204, headers });
          } else if ([...url.searchParams.keys()].some((name) => name.toLowerCase().startsWith('x-amz-checksum-'))) {
            await route.fulfill({ status: 400, headers });
          } else if (request.method() === 'PUT') {
            if (rejectUpload) {
              rejectUpload = false;
              await route.fulfill({ status: 503, headers });
            } else {
              objects.set(path, request.postDataBuffer()!);
              await route.fulfill({ status: 200, headers });
            }
          } else {
            const body = objects.get(path);
            if (rejectDownload && context === contextB) {
              rejectDownload = false;
              await route.fulfill({ status: 403, headers });
            } else {
              await route.fulfill({ status: body ? 200 : 404, headers, body });
            }
          }
        });
      }
      const pageA = await contextA.newPage();
      const pageB = await contextB.newPage();
      for (const [side, page] of [['sender', pageA], ['recipient', pageB]] as const) {
        page.on('console', (entry) => {
          if (/Failed to (send|decrypt)|MediaUploader/i.test(entry.text())) {
            diagnostics.push(`${side} ${entry.text()}`);
          }
        });
        page.on('response', (response) => {
          if (response.url().includes('/media/') && response.status() >= 400) {
            diagnostics.push(`${side} media HTTP ${response.status()}`);
          }
        });
      }
      await pageA.goto('/');
      await pageB.goto('/');
      await completeProfileSetup(pageA);
      await completeProfileSetup(pageB);
      await pageA.getByRole('button', { name: 'Find a Stranger' }).click();
      await pageB.getByRole('button', { name: 'Find a Stranger' }).click();
      await expect(pageA.getByRole('button', { name: 'End Chat' })).toBeVisible();

      await pageA.locator('input[type=file]').setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: photo });
      const send = pageA.getByRole('button', { name: 'Send message', exact: true });
      await send.click();
      await expect(pageA.getByText(/Photo could not be sent/)).toBeVisible();
      await expect(pageA.getByRole('button', { name: 'Remove attachment' })).toBeVisible();
      await send.click();
      await expect(pageB.getByText('Unable to download this photo. Reload the page to retry.')).toBeVisible();
      await pageB.reload();
      const receivedPhoto = pageB.getByRole('img', { name: 'Encrypted photo', exact: true });
      await expect(receivedPhoto).toBeVisible();
      await expect.poll(() => receivedPhoto.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1);
      expect([...objects.values()][0].equals(photo)).toBe(false);

      await pageA.getByRole('button', { name: 'Record voice message' }).click();
      await expect(pageA.getByRole('button', { name: 'Finish recording' })).toBeVisible();
      await expect(pageA.getByText('0:02', { exact: true })).toBeVisible();
      await pageA.getByRole('button', { name: 'Finish recording' }).click();
      await send.click();
      await expect(pageB.getByRole('button', { name: 'Play voice note' })).toBeVisible();
      await pageB.getByRole('button', { name: 'Play voice note' }).click();
      await expect(pageB.getByRole('button', { name: 'Pause voice note' })).toBeVisible();

      await pageA.route('**/media/presigned-upload', (route) => route.fulfill({
        status: 503,
        json: { code: 'MEDIA_STORAGE_NOT_CONFIGURED' },
      }));
      await pageA.locator('input[type=file]').setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: photo });
      await send.click();
      await expect(receivedPhoto).toHaveCount(2);
      expect(objects.size).toBe(2);
    } catch (error) {
      await test.info().attach('media diagnostics', { body: diagnostics.join('\n'), contentType: 'text/plain' });
      throw error;
    } finally {
      await contextA.close();
      await contextB.close();
    }
  });
});
