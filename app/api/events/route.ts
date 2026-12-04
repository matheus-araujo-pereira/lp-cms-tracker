import { z } from "zod";
import { recordDemoEvent } from "@/lib/demo-store";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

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
  metadata: z
    .record(z.string(), z.unknown())
    .optional()
    .default({}),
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
  const supabase = createSupabaseServiceClient();

  if (!supabase) {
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
        persisted: false,
        mode: "demo_fallback",
        eventId: demoEvent.id,
        event_name: payload.event_name,
      },
      { status: 200 }
    );
  }

  try {
    const { data, error } = await supabase
      .from("tracking_events")
      .insert({
        event_name: payload.event_name,
        element_id: payload.element_id,
        element_label: payload.element_label,
        target_url: payload.target_url,
        metadata: payload.metadata,
      })
      .select("id, created_at")
      .single();

    if (error) {
      console.warn(
        "[api/events] Falha ao gravar evento no Supabase (modo não-bloqueante):",
        error.message
      );
      return Response.json(
        {
          ok: true,
          persisted: false,
          warning: "Evento recebido, mas não persistido no banco.",
        },
        { status: 200 }
      );
    }

    return Response.json(
      {
        ok: true,
        persisted: true,
        eventId: data.id,
        createdAt: data.created_at,
      },
      { status: 201 }
    );
  } catch (error) {
    console.warn("[api/events] Exceção ao gravar evento:", error);
    return Response.json(
      {
        ok: true,
        persisted: false,
        warning: "Evento recebido sem persistência por erro transitório.",
      },
      { status: 200 }
    );
  }
}
