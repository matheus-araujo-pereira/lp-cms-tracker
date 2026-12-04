import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildWhatsAppUrl,
  dispatchTrackingEvent,
  sanitizeTrackingId,
} from "@/lib/tracking";

describe("lib/tracking", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("sanitizeTrackingId", () => {
    it("aceita IDs válidos de GA4 e Meta Pixel", () => {
      expect(sanitizeTrackingId("G-ABC123XYZ")).toBe("G-ABC123XYZ");
      expect(sanitizeTrackingId(" 123456789012345 ")).toBe("123456789012345");
    });

    it("rejeita strings vazias ou com caracteres potencialmente inseguros", () => {
      expect(sanitizeTrackingId("")).toBeNull();
      expect(sanitizeTrackingId(null)).toBeNull();
      expect(sanitizeTrackingId("G-123'; alert(1)")).toBeNull();
    });
  });

  describe("buildWhatsAppUrl", () => {
    it("normaliza telefone e inclui mensagem padrão, contexto e UTMs", () => {
      const url = buildWhatsAppUrl({
        phoneNumber: "+55 (11) 99999-8888",
        defaultMessage: "Olá, quero orçamento.",
        contextLabel: "Hero - LP Comercial",
        utms: {
          utm_source: "99freelas",
          utm_medium: "portfolio",
          utm_campaign: "demo",
        },
      });

      expect(url.startsWith("https://wa.me/5511999998888?text=")).toBe(true);
      const decoded = decodeURIComponent(url.split("?text=")[1] ?? "");
      expect(decoded).toContain("Olá, quero orçamento.");
      expect(decoded).toContain("interesse: Hero - LP Comercial");
      expect(decoded).toContain("origem: 99freelas");
      expect(decoded).toContain("mídia: portfolio");
      expect(decoded).toContain("campanha: demo");
    });

    it("permite sobrescrever com customMessage sem anexar colchetes quando não há UTMs/contexto", () => {
      const url = buildWhatsAppUrl({
        phoneNumber: "5521988887777",
        defaultMessage: "Mensagem padrão",
        customMessage: "Mensagem personalizada do case",
      });

      expect(url).toBe(
        `https://wa.me/5521988887777?text=${encodeURIComponent(
          "Mensagem personalizada do case"
        )}`
      );
    });
  });

  describe("dispatchTrackingEvent", () => {
    it("despacha para dataLayer, gtag, fbq e POST /api/events com UTMs", async () => {
      const dataLayer: Array<Record<string, unknown>> = [];
      const gtag = vi.fn();
      const fbq = vi.fn();
      const fetchMock = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ ok: true }), { status: 201 })
      );

      vi.stubGlobal("window", {
        location: {
          pathname: "/",
          search: "?utm_source=99freelas&utm_campaign=vitrine",
        },
        sessionStorage: {
          getItem: vi.fn(() => null),
          setItem: vi.fn(),
        },
        dataLayer,
        gtag,
        fbq,
      });
      vi.stubGlobal("fetch", fetchMock);

      const result = await dispatchTrackingEvent(
        {
          event_name: "lead_submit",
          element_id: "lead_capture_form",
          element_label: "Formulário de Orçamento",
          target_url: "/api/leads",
          metadata: { has_company: true },
        },
        {
          datalayerEnabled: true,
          gaMeasurementId: "G-TEST1234",
          metaPixelId: "1234567890",
        }
      );

      expect(result.channels).toEqual([
        "dataLayer",
        "gtag",
        "fbq",
        "api/events",
      ]);

      expect(dataLayer).toHaveLength(1);
      expect(dataLayer[0]).toMatchObject({
        event: "lead_submit",
        element_id: "lead_capture_form",
        utm_source: "99freelas",
        utm_campaign: "vitrine",
        has_company: true,
      });

      expect(gtag).toHaveBeenCalledWith(
        "event",
        "lead_submit",
        expect.objectContaining({
          event_category: "lp_interaction",
          event_label: "Formulário de Orçamento",
          utm_source: "99freelas",
        })
      );

      expect(fbq).toHaveBeenCalledWith(
        "track",
        "Lead",
        expect.objectContaining({
          content_name: "Formulário de Orçamento",
          utm_source: "99freelas",
        })
      );

      expect(fetchMock).toHaveBeenCalledWith(
        "/api/events",
        expect.objectContaining({
          method: "POST",
          keepalive: true,
        })
      );
    });

    it("não falha nem lança exceção quando POST /api/events falha na rede", async () => {
      const fetchMock = vi.fn().mockRejectedValue(new Error("Network down"));

      vi.stubGlobal("window", {
        location: { pathname: "/", search: "" },
        sessionStorage: {
          getItem: vi.fn(() => null),
          setItem: vi.fn(),
        },
      });
      vi.stubGlobal("fetch", fetchMock);

      const result = await dispatchTrackingEvent(
        {
          event_name: "cta_click",
          element_id: "hero_cta",
        },
        {
          datalayerEnabled: false,
          gaMeasurementId: null,
          metaPixelId: null,
        }
      );

      expect(result.event_name).toBe("cta_click");
      expect(result.channels).toEqual(["api/events"]);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });
});
