import { z } from "zod";
import { recordDemoLead } from "@/lib/demo-store";

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) => (value && value.length > 0 ? value : null));

const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome (mínimo de 2 caracteres).")
    .max(120, "O nome pode ter no máximo 120 caracteres."),
  email: z
    .string()
    .trim()
    .email("Informe um e-mail válido.")
    .max(160, "O e-mail pode ter no máximo 160 caracteres."),
  phone: optionalTrimmedString(40),
  company: optionalTrimmedString(120),
  message: optionalTrimmedString(2000),
  source_page: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : "/")),
  utm_source: optionalTrimmedString(120),
  utm_medium: optionalTrimmedString(120),
  utm_campaign: optionalTrimmedString(120),
});

export async function POST(request: Request) {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      {
        ok: false,
        error: "Payload JSON inválido.",
      },
      { status: 400 }
    );
  }

  const parsed = leadSchema.safeParse(rawBody);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }

    return Response.json(
      {
        ok: false,
        error: "Verifique os campos obrigatórios antes de enviar.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const demoLead = recordDemoLead({
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    company: payload.company,
    message: payload.message,
    source_page: payload.source_page,
    utm_source: payload.utm_source,
    utm_medium: payload.utm_medium,
    utm_campaign: payload.utm_campaign,
  });

  return Response.json(
    {
      ok: true,
      persisted: true,
      mode: "demo_vitrine",
      leadId: demoLead.id,
      createdAt: demoLead.created_at,
      message:
        "Briefing recebido com sucesso na vitrine interativa! Você já pode acompanhá-lo no painel /admin.",
      lead: {
        name: demoLead.name,
        email: demoLead.email,
        source_page: demoLead.source_page,
        utm_source: demoLead.utm_source,
        utm_medium: demoLead.utm_medium,
        utm_campaign: demoLead.utm_campaign,
      },
    },
    { status: 201 }
  );
}
