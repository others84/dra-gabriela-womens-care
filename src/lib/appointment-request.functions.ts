import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";

import { appointmentRequestSchema } from "@/lib/appointment-request";
import type { Database } from "@/integrations/supabase/types";

export const submitAppointmentRequest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => appointmentRequestSchema.parse(input))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    const supabaseUrl = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
    const publishableKey =
      process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

    if (!supabaseUrl || !publishableKey) {
      throw new Error("El almacenamiento de solicitudes no está configurado.");
    }

    const supabase = createClient<Database>(supabaseUrl, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (
            publishableKey.startsWith("sb_") &&
            headers.get("Authorization") === `Bearer ${publishableKey}`
          ) {
            headers.delete("Authorization");
          }
          headers.set("apikey", publishableKey);
          return fetch(input, { ...init, headers });
        },
      },
    });

    const { error } = await supabase.from("appointment_requests").insert({
      id,
      full_name: data.fullName,
      email: data.email,
      phone: data.phone || null,
      service: data.service || null,
      message: data.message || null,
    });

    if (error) {
      console.error("No se pudo guardar la solicitud de cita:", error.message);
      throw new Error("No pudimos guardar la solicitud de cita.");
    }

    // A delivery failure must not discard the saved request or invite duplicates.
    const { notifyAppointmentOwner } = await import('./appointment-email.server');
    const emailStatus = await notifyAppointmentOwner(id, data);
    if (emailStatus !== 'sent') {
      console.warn('Solicitud guardada; aviso por correo pendiente:', emailStatus);
    }
    return { ok: true, emailStatus };
  });
