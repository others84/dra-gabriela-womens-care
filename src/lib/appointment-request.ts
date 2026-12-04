import { z } from "zod";

export const appointmentRequestSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Escribe tu nombre completo.")
    .max(100, "El nombre debe tener menos de 100 caracteres."),
  email: z
    .string()
    .trim()
    .min(1, "Escribe tu correo electrónico.")
    .email("Escribe un correo electrónico válido.")
    .max(255, "El correo debe tener menos de 255 caracteres."),
  phone: z
    .string()
    .trim()
    .max(20, "El teléfono debe tener menos de 20 caracteres.")
    .refine(
      (value) => value === "" || /^[0-9+()\s-]{8,20}$/.test(value),
      "Escribe un teléfono válido o deja el campo vacío.",
    ),
  service: z.string().trim().max(100, "El servicio debe tener menos de 100 caracteres."),
  preferredDate: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value),
      "Selecciona una fecha válida.",
    ),
  message: z.string().trim().max(1000, "El mensaje debe tener menos de 1000 caracteres."),
});

export type AppointmentRequestInput = z.infer<typeof appointmentRequestSchema>;
