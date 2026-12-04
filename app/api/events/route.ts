import { z } from "zod";
import { recordDemoEvent } from "@/lib/demo-store";

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) => (value && value.length > 0 ? value : null));

const trackingEventSchema = z.object({
  event_name: z
    .string()
    .trim()
    .min(1, "event_name é obrigatório.")
    .max(80, "event_name excede o limite de 80 caracteres."),
  element_id: optionalTrimmedString(120),
  element_label: optionalTrimmedString(200),
  target_url: optionalTrimmedString(500),
  metadata: z.record(z.string(), z.unknown()).optional().default({}),
});

export async function POST(request: Request) {
  let rawBody: unknown;

  try {
    const text = await request.text();
    rawBody = text ? JSON.parse(text) : null;
  } catch {
    return Response.json(
      {
        ok: false,
        error: "Payload de evento inválido.",
      },
      { status: 400 }
    );
  }

  const parsed = trackingEventSchema.safeParse(rawBody);

  if (!parsed.success) {
    return Response.json(
      {
        ok: false,
        error: "Campos de rastreamento inválidos.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const demoEvent = recordDemoEvent({
    event_name: payload.event_name,
    element_id: payload.element_id,
    element_label: payload.element_label,
    target_url: payload.target_url,
    metadata: payload.metadata,
  });

  return Response.json(
    {
      ok: true,
      persisted: true,
      mode: "demo_vitrine",
      eventId: demoEvent.id,
      createdAt: demoEvent.created_at,
      event_name: payload.event_name,
    },
    { status: 201 }
  );
}
