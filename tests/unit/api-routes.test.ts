import { beforeEach, describe, expect, it } from "vitest";
import { POST as postEvent } from "@/app/api/events/route";
import { GET as getHealth } from "@/app/api/health/route";
import { POST as postLead } from "@/app/api/leads/route";
import { getDemoAdminSnapshot, resetDemoStore } from "@/lib/demo-store";

describe("API Route Handlers", () => {
  beforeEach(() => {
    resetDemoStore();
  });

  describe("GET /api/health", () => {
    it("retorna status 200 com payload de saúde válido", async () => {
      const response = await getHealth();
      expect(response.status).toBe(200);

      const body = (await response.json()) as {
        ok: boolean;
        service: string;
        timestamp: string;
      };

      expect(body.ok).toBe(true);
      expect(body.service).toBe("lp-cms-tracker");
      expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
    });
  });

  describe("POST /api/leads", () => {
    it("rejeita JSON malformado com status 400", async () => {
      const request = new Request("http://localhost:3000/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{invalid-json",
      });

      const response = await postLead(request);
      expect(response.status).toBe(400);

      const body = (await response.json()) as { ok: boolean; error: string };
      expect(body.ok).toBe(false);
      expect(body.error).toContain("JSON");
    });

    it("valida campos obrigatórios e retorna fieldErrors", async () => {
      const request = new Request("http://localhost:3000/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "A",
          email: "email-invalido",
        }),
      });

      const response = await postLead(request);
      expect(response.status).toBe(400);

      const body = (await response.json()) as {
        ok: boolean;
        fieldErrors?: Record<string, string>;
      };

      expect(body.ok).toBe(false);
      expect(body.fieldErrors?.name).toBeTruthy();
      expect(body.fieldErrors?.email).toBeTruthy();
    });

    it("registra lead válido com UTMs na vitrine e retorna status 201", async () => {
      const request = new Request("http://localhost:3000/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Lucas Oliveira",
          email: "lucas@agencia.com.br",
          phone: "(11) 98888-7777",
          company: "Agência Conversão",
          message: "Preciso de uma landing page para Google Ads.",
          source_page: "/",
          utm_source: "99freelas",
          utm_medium: "portfolio",
          utm_campaign: "teste_unit",
        }),
      });

      const response = await postLead(request);
      expect(response.status).toBe(201);

      const body = (await response.json()) as {
        ok: boolean;
        persisted: boolean;
        mode: string;
        leadId: string;
      };

      expect(body.ok).toBe(true);
      expect(body.persisted).toBe(true);
      expect(body.mode).toBe("demo_vitrine");
      expect(body.leadId).toBeTruthy();

      const snapshot = getDemoAdminSnapshot();
      expect(snapshot.leads[0]?.email).toBe("lucas@agencia.com.br");
      expect(snapshot.leads[0]?.utm_source).toBe("99freelas");
      expect(snapshot.leads[0]?.utm_campaign).toBe("teste_unit");
    });
  });

  describe("POST /api/events", () => {
    it("rejeita payload inválido com status 400", async () => {
      const request = new Request("http://localhost:3000/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_name: "   " }),
      });

      const response = await postEvent(request);
      expect(response.status).toBe(400);

      const body = (await response.json()) as { ok: boolean };
      expect(body.ok).toBe(false);
    });

    it("registra evento de rastreamento com metadata e retorna status 201", async () => {
      const request = new Request("http://localhost:3000/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_name: "whatsapp_click",
          element_id: "hero_whatsapp_primary",
          element_label: "Solicitar orçamento no WhatsApp",
          target_url: "https://wa.me/5511999999999",
          metadata: {
            utm_source: "99freelas",
            channel: "whatsapp",
          },
        }),
      });

      const response = await postEvent(request);
      expect(response.status).toBe(201);

      const body = (await response.json()) as {
        ok: boolean;
        persisted: boolean;
        eventId: string;
        event_name: string;
      };

      expect(body.ok).toBe(true);
      expect(body.persisted).toBe(true);
      expect(body.eventId).toBeTruthy();
      expect(body.event_name).toBe("whatsapp_click");

      const snapshot = getDemoAdminSnapshot();
      expect(snapshot.events[0]?.event_name).toBe("whatsapp_click");
      expect(snapshot.events[0]?.element_id).toBe("hero_whatsapp_primary");
      expect(snapshot.events[0]?.metadata).toMatchObject({
        utm_source: "99freelas",
        channel: "whatsapp",
      });
    });
  });
});
