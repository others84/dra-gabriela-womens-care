import { afterEach, describe, expect, it, vi } from 'vitest';
import { notifyAppointmentOwner } from '@/lib/appointment-email.server';

const request = {
  fullName: 'Prueba de correo', email: 'prueba@example.com',
  phone: '2311381947', service: '', message: 'Solicitud de prueba.',
};
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('VPS email notification', () => {
  it('keeps preview submissions working when SMTP is not configured', async () => {
    vi.stubEnv('SMTP_RELAY_PORT', '');
    const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock);
    expect(await notifyAppointmentOwner('test-id', request)).toBe('not_configured');
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it('sends the stored request id only to the local VPS service', async () => {
    vi.stubEnv('SMTP_RELAY_PORT', '3103');
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ sent: true }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await notifyAppointmentOwner('test-id', request)).toBe('sent');
    expect(fetchMock).toHaveBeenCalledWith('http://127.0.0.1:3103/appointment', expect.objectContaining({
      method: 'POST', body: JSON.stringify({ id: 'test-id', ...request }), redirect: 'manual',
    }));
  });
  it('does not throw or retry when SMTP fails after the request was stored', async () => {
    vi.stubEnv('SMTP_RELAY_PORT', '3103');
    const fetchMock = vi.fn().mockRejectedValue(new Error('Unavailable'));
    vi.stubGlobal('fetch', fetchMock);
    expect(await notifyAppointmentOwner('test-id', request)).toBe('failed');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});