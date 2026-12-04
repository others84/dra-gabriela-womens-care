import { describe, expect, it } from "vitest";

import { appointmentRequestSchema } from "@/lib/appointment-request";

const validRequest = {
  fullName: "María López",
  email: "maria@example.com",
  phone: "231 138 1947",
  service: "Papanicolau",
  message: "Prefiero una cita por la mañana.",
};

describe("Appointment request validation", () => {
  it("requires the visitor's full name", () => {
    const result = appointmentRequestSchema.safeParse({ ...validRequest, fullName: "" });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.fullName).toContain(
      "Escribe tu nombre completo.",
    );
  });

  it("requires a valid email address", () => {
    const result = appointmentRequestSchema.safeParse({
      ...validRequest,
      email: "correo-invalido",
    });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.email).toContain(
      "Escribe un correo electrónico válido.",
    );
  });

  it("accepts a complete request with optional contact preferences", () => {
    expect(appointmentRequestSchema.parse(validRequest)).toEqual(validRequest);
  });

  it("accepts a message of exactly 500 characters", () => {
    const result = appointmentRequestSchema.parse({ ...validRequest, message: "a".repeat(500) });
    expect(result.message).toHaveLength(500);
  });

  it("does not retain a preferred date in requests", () => {
    const result = appointmentRequestSchema.parse({ ...validRequest, preferredDate: "2026-12-10" });
    expect(result).not.toHaveProperty("preferredDate");
  });

  it("rejects messages longer than 500 characters", () => {
    const result = appointmentRequestSchema.safeParse({
      ...validRequest,
      message: "a".repeat(501),
    });

    expect(result.success).toBe(false);
  });
});
