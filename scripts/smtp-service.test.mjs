import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSmtpService, smtpConfig, OWNER_EMAIL, isEntryPoint } from './smtp-service.mjs';

const data = {
  id: 'd1047b90-bba4-4e77-8f04-6386f1518555',
  fullName: 'Prueba de contacto', email: 'prueba@example.com',
  phone: '2311381947', service: 'Consulta', message: 'Solicitud de prueba.',
};
async function withService(transport, run) {
  const server = createSmtpService(transport, 'avisos@example.com');
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  try { await run(`http://127.0.0.1:${address.port}/appointment`); }
  finally { await new Promise((resolve) => server.close(resolve)); }
}
const post = (url, body, headers = {}) => fetch(url, {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body),
});
test('each notification targets Ventas@sgcopuebla.com.mx, not a browser-selected address', async () => {
  let message;
  await withService({ sendMail: async (mail) => { message = mail; return { accepted: [OWNER_EMAIL] }; } }, async (url) => {
    assert.equal((await post(url, data)).status, 200);
    assert.equal(message.to, 'Ventas@sgcopuebla.com.mx');
    assert.equal(message.replyTo, data.email);
    assert.ok(message.text.includes(data.message));
    assert.equal((await post(url, { ...data, to: 'other@example.com' })).status, 400);
  });
});
test('does not send the same stored request twice in one process', async () => {
  let calls = 0;
  await withService({ sendMail: async () => { calls++; return { accepted: [OWNER_EMAIL] }; } }, async (url) => {
    await post(url, data); await post(url, data); assert.equal(calls, 1);
  });
});
test('rejects browser-origin calls', async () => {
  await withService({ sendMail: async () => { throw new Error('Must not send'); } }, async (url) => {
    assert.equal((await post(url, data, { Origin: 'https://example.com' })).status, 403);
  });
});
test('reports rejected SMTP sends without success', async () => {
  await withService({ sendMail: async () => ({ accepted: [] }) }, async (url) => {
    const response = await post(url, data);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { sent: false });
  });
});
test('SMTP requires verified TLS on ports 465 and 587', () => {
  const env = { SMTP_HOST: 'smtp.example.com', SMTP_USER: 'avisos@example.com', SMTP_PASS: 'test-only' };
  assert.equal(smtpConfig(env).options.secure, true);
  assert.equal(smtpConfig({ ...env, SMTP_PORT: '587' }).options.requireTLS, true);
  assert.equal(smtpConfig(env).options.tls.rejectUnauthorized, true);
  assert.throws(() => smtpConfig({ ...env, SMTP_PORT: '25' }));
});
test('arranca también cuando PM2 lo carga con su propio lanzador', () => {
  const url = 'file:///var/www/dra/scripts/smtp-service.mjs';
  const launcher = '/usr/lib/node_modules/pm2/lib/ProcessContainerFork.js';
  assert.equal(isEntryPoint(url, launcher, '/var/www/dra/scripts/smtp-service.mjs'), true);
  assert.equal(isEntryPoint(url, '/var/www/dra/scripts/smtp-service.mjs', undefined), true);
  assert.equal(isEntryPoint(url, launcher, undefined), false);
});
