import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { submitAppointmentRequest } from "@/lib/appointment-request.functions";
import {
  appointmentRequestSchema,
  type AppointmentRequestInput,
} from "@/lib/appointment-request";
import { SERVICES } from "@/lib/site";

const inputClass =
  "mt-2 w-full rounded-lg border border-input bg-background px-4 py-3 text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20";

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-destructive">
      {message}
    </p>
  );
}

export function AppointmentRequestForm() {
  const submitRequest = useServerFn(submitAppointmentRequest);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentRequestInput>({
    resolver: zodResolver(appointmentRequestSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      service: "",
      preferredDate: "",
      message: "",
    },
  });

  const onSubmit = async (values: AppointmentRequestInput) => {
    setStatus("idle");
    try {
      await submitRequest({ data: values });
      reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm md:p-8"
      noValidate
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="appointment-name" className="font-semibold">
            Nombre completo <span className="text-primary">*</span>
          </label>
          <input
            id="appointment-name"
            type="text"
            autoComplete="name"
            maxLength={100}
            className={inputClass}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "appointment-name-error" : undefined}
            {...register("fullName")}
          />
          <FieldError id="appointment-name-error" message={errors.fullName?.message} />
        </div>

        <div>
          <label htmlFor="appointment-email" className="font-semibold">
            Correo electrónico <span className="text-primary">*</span>
          </label>
          <input
            id="appointment-email"
            type="email"
            autoComplete="email"
            maxLength={255}
            className={inputClass}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "appointment-email-error" : undefined}
            {...register("email")}
          />
          <FieldError id="appointment-email-error" message={errors.email?.message} />
        </div>

        <div>
          <label htmlFor="appointment-phone" className="font-semibold">
            Teléfono
          </label>
          <input
            id="appointment-phone"
            type="tel"
            autoComplete="tel"
            maxLength={20}
            placeholder="231 138 1947"
            className={inputClass}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "appointment-phone-error" : undefined}
            {...register("phone")}
          />
          <FieldError id="appointment-phone-error" message={errors.phone?.message} />
        </div>

        <div>
          <label htmlFor="appointment-service" className="font-semibold">
            Servicio de interés
          </label>
          <select id="appointment-service" className={inputClass} {...register("service")}>
            <option value="">Selecciona un servicio (opcional)</option>
            {SERVICES.map((service) => (
              <option key={service.id} value={service.title}>
                {service.title}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="appointment-date" className="font-semibold">
            Fecha preferida
          </label>
          <input
            id="appointment-date"
            type="date"
            className={inputClass}
            aria-invalid={Boolean(errors.preferredDate)}
            aria-describedby={errors.preferredDate ? "appointment-date-error" : undefined}
            {...register("preferredDate")}
          />
          <FieldError id="appointment-date-error" message={errors.preferredDate?.message} />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="appointment-message" className="font-semibold">
            Mensaje
          </label>
          <textarea
            id="appointment-message"
            rows={4}
            maxLength={1000}
            placeholder="Cuéntanos brevemente el motivo de tu consulta o indica un horario de preferencia."
            className={`${inputClass} resize-y`}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "appointment-message-error" : undefined}
            {...register("message")}
          />
          <FieldError id="appointment-message-error" message={errors.message?.message} />
        </div>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">
        Usaremos tus datos únicamente para atender esta solicitud. Consulta nuestro{" "}
        <Link to="/aviso-de-privacidad" className="font-semibold text-primary underline">
          Aviso de Privacidad
        </Link>
        .
      </p>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 text-lg font-semibold text-primary-foreground shadow-md transition hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Send className="size-5" aria-hidden="true" />
        {isSubmitting ? "Enviando solicitud…" : "Enviar solicitud"}
      </button>

      {status === "success" && (
        <div
          role="status"
          className="mt-5 flex items-start gap-3 rounded-lg border border-primary/25 bg-secondary p-4 text-secondary-foreground"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <p>
            <strong>Recibimos tu solicitud.</strong> El consultorio se comunicará contigo para
            confirmar la cita.
          </p>
        </div>
      )}

      {status === "error" && (
        <p role="alert" className="mt-5 rounded-lg bg-destructive/10 p-4 text-destructive">
          No pudimos enviar tu solicitud. Inténtalo de nuevo o llama al 231 138 1947.
        </p>
      )}
    </form>
  );
}
