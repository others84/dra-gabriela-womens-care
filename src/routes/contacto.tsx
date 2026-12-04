import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone } from "lucide-react";
import { AppointmentRequestForm } from "@/components/AppointmentRequestForm";
import { PageHero } from "@/components/SiteLayout";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/contacto")({
  head: () => ({
    meta: [
      { title: "Contacto y ubicación | Ginecóloga en Teziutlán" },
      { name: "description", content: "Agenda tu cita: Calle Miguel Hidalgo 410-3, Edificio CEMS, Col. Centro, Teziutlán, Puebla, CP 73800. Tel. 231 138 1947." },
      { property: "og:title", content: "Contacto | Dra. Gabriela Puig Morales" },
      { property: "og:description", content: "Ubicación, teléfono y WhatsApp para agendar tu cita en Teziutlán." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contacto,
});

function Contacto() {
  return (
    <>
      <PageHero title="Ubicación y citas" />
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-2">
        <div className="space-y-5">
          <h2 className="text-3xl">Contacto directo</h2>
          <p className="flex gap-3 text-lg"><Phone className="text-primary" /> <a href={`tel:${SITE.phone}`}>{SITE.phoneDisplay}</a></p>
          <p className="flex gap-3 text-lg"><MapPin className="shrink-0 text-primary" /> <span>{SITE.address}<br /><span className="text-base text-muted-foreground">{SITE.addressNote}</span></span></p>
          <p className="text-muted-foreground">Ubicación accesible para pacientes de zonas rurales y afueras de Teziutlán.</p>
        </div>
        <iframe title="Mapa del consultorio" src={SITE.mapSrc} className="h-[420px] w-full rounded-lg border-0" loading="lazy" />
      </section>
      <section aria-labelledby="appointment-request-title" className="bg-muted/45">
        <div className="mx-auto max-w-4xl px-5 py-14">
          <div className="mb-8 text-center">
            <h2 id="appointment-request-title" className="text-3xl md:text-4xl">
              Solicita una cita
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
              Comparte tus datos y tus preferencias. El consultorio se comunicará contigo para
              confirmar disponibilidad, fecha y horario.
            </p>
          </div>
          <AppointmentRequestForm />
        </div>
      </section>
    </>
  );
}
