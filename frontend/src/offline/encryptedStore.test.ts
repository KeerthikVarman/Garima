import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  decryptPayload,
  encryptPayload,
  generateSessionAesKey,
  sha256Base16,
} from './encryptedStore';

describe('Offline Web Crypto AES-256-GCM Encryption', () => {
  it('encrypts and decrypts assessment answers cleanly with unique IVs', async () => {
    const key = await generateSessionAesKey();
    const payload = { answers: { phq1: 1, phq2: 2, phq9: 0 }, durationSeconds: 142 };

    const e1 = await encryptPayload(key, payload);
    const e2 = await encryptPayload(key, payload);

    assert.notEqual(e1.ivBase64, e2.ivBase64);
    assert.notEqual(e1.cipherBase64, e2.cipherBase64);
    assert.equal(e1.payloadHash, await sha256Base16(JSON.stringify(payload)));
    assert.equal(e1.cipherBase64.includes('phq1'), false);

    const decoded = await decryptPayload<typeof payload>(key, e1.ivBase64, e1.cipherBase64);
    assert.deepEqual(decoded, payload);
  });

  it('rejects tampered ciphertext (GCM authentication tag check)', async () => {
    const key = await generateSessionAesKey();
    const enc = await encryptPayload(key, { answers: { gad1: 3 } });
    const bytes = Buffer.from(enc.cipherBase64, 'base64');
    bytes[0] = bytes[0] ^ 0xff;
    await assert.rejects(() => decryptPayload(key, enc.ivBase64, bytes.toString('base64')));
  });
});
