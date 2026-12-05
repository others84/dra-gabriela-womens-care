import type { AppointmentRequestInput } from './appointment-request';

export async function notifyAppointmentOwner(id: string, data: AppointmentRequestInput) {
  const port = process.env['SMTP_RELAY_PORT'];
  if (!port) return 'not_configured' as const;
  if (!/^\d+$/.test(port) || Number(port) < 1024 || Number(port) > 65535) return 'failed' as const;
  try {
    const response = await fetch(`http://127.0.0.1:${port}/appointment`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...data }), signal: AbortSignal.timeout(25000), redirect: 'manual',
    });
    if (!response.ok) return 'failed' as const;
    const result = await response.json() as { sent?: boolean };
    return result.sent === true ? 'sent' as const : 'failed' as const;
  } catch { return 'failed' as const; }
}