import http from 'node:http';
import { pathToFileURL } from 'node:url';
import nodemailer from 'nodemailer';
import { z } from 'zod';

export const OWNER_EMAIL = 'Ventas@sgcopuebla.com.mx';
const requestSchema = z.object({
  id: z.string().uuid(), fullName: z.string().trim().min(2).max(100),
  email: z.string().email().max(255), phone: z.string().max(20),
  service: z.string().max(100), message: z.string().max(500),
}).strict();

export function createSmtpService(transport, from) {
  const sent = new Map();
  let busy = false;
  return http.createServer(async (req, res) => {
    const respond = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(data));
    };
    // Private to the VPS: no browser requests or public binding.
    if (req.headers.origin || req.socket.remoteAddress !== '127.0.0.1') {
      respond(403, { sent: false }); return;
    }
    if (req.method !== 'POST' || req.url !== '/appointment') {
      respond(404, { sent: false }); return;
    }
    let input;
    try {
      let body = '';
      for await (const chunk of req) {
        body += chunk.toString();
        if (Buffer.byteLength(body) > 8192) throw new Error('Body too large');
      }
      input = requestSchema.parse(JSON.parse(body));
    } catch {
      respond(400, { sent: false }); return;
    }
    const now = Date.now();
    for (const [id, expiry] of sent) if (expiry < now) sent.delete(id);
    if (sent.has(input.id)) { respond(200, { sent: true }); return; }
    if (busy) { respond(503, { sent: false }); return; }
    busy = true;
    try {
      const result = await transport.sendMail({
        from: { name: 'Consultorio Dra. Blanca Gabriela Puig Morales', address: from },
        to: OWNER_EMAIL, replyTo: input.email,
        subject: 'Nueva solicitud de contacto del consultorio',
        messageId: `<appointment-${input.id}@${from.split('@')[1]}>`,
        text: [
          `Nombre: ${input.fullName}`, `Correo: ${input.email}`,
          `Teléfono: ${input.phone || 'No indicado'}`,
          `Servicio: ${input.service || 'No indicado'}`,
          '', 'Mensaje:', input.message || 'No indicado', '', `Referencia: ${input.id}`,
        ].join('\n'),
        disableFileAccess: true, disableUrlAccess: true,
      });
      if (!result.accepted?.some((address) => String(address).toLowerCase() === OWNER_EMAIL.toLowerCase())) {
        throw new Error('Recipient not accepted');
      }
      if (sent.size >= 500) sent.delete(sent.keys().next().value);
      sent.set(input.id, now + 86_400_000);
      respond(200, { sent: true });
    } catch {
      console.error('No se pudo enviar el aviso SMTP; la solicitud permanece guardada.');
      respond(502, { sent: false });
    } finally { busy = false; }
  });
}

export function smtpConfig(env) {
  const host = env.SMTP_HOST;
  const user = env.SMTP_USER;
  const pass = env.SMTP_PASS;
  const from = env.SMTP_FROM || user;
  const port = Number(env.SMTP_PORT || '465');
  if (!host || !user || !pass || !from || !z.string().email().safeParse(from).success || ![465, 587].includes(port)) {
    throw new Error('Configura SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM y SMTP_PORT (465 o 587).');
  }
  return { from, options: {
    host, port, secure: port === 465, requireTLS: true,
    auth: { user, pass }, tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
  } };
}

// PM2 loads this file through its own launcher, so argv[1] is not this script there.
export function isEntryPoint(moduleUrl, argvPath, pm2Path) {
  return [argvPath, pm2Path].some((path) => Boolean(path) && pathToFileURL(path).href === moduleUrl);
}

if (isEntryPoint(import.meta.url, process.argv[1], process.env.pm_exec_path)) {
  const { from, options } = smtpConfig(process.env);
  const port = Number(process.env.SMTP_RELAY_PORT || '3103');
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Puerto de correo inválido.');
  createSmtpService(nodemailer.createTransport(options), from).listen(port, '127.0.0.1', () => {
    console.log('Servicio de avisos SMTP listo en la interfaz local del VPS.');
  });
}