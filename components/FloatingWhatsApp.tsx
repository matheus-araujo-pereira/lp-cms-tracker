"use client";

import { useState } from "react";
import { TrackedLink } from "@/components/TrackedLink";
import { useTracking } from "@/components/TrackingProvider";

export function FloatingWhatsApp() {
  const { recentEvents, config } = useTracking();
  const [showInspector, setShowInspector] = useState(false);

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6">
      {showInspector ? (
        <div className="w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-800 bg-slate-950/95 p-4 text-white shadow-2xl backdrop-blur">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div>
              <p className="text-xs font-semibold text-emerald-400">
                Monitor de Tracking ao Vivo
              </p>
              <p className="text-[11px] text-slate-400">
                dataLayer {config.datalayerEnabled ? "ON" : "OFF"} • GA4{" "}
                {config.gaMeasurementId ? "ON" : "—"} • Pixel{" "}
                {config.metaPixelId ? "ON" : "—"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowInspector(false)}
              className="cursor-pointer rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Fechar monitor de tracking"
            >
              ✕
            </button>
          </div>

          <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
            {recentEvents.length === 0 ? (
              <li className="text-xs text-slate-400">
                Aguardando eventos...
              </li>
            ) : (
              recentEvents.map((ev) => (
                <li
                  key={ev.id}
                  className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-emerald-300">
                      {ev.event_name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {ev.channels.join(" + ")}
                    </span>
                  </div>
                  {ev.element_label ? (
                    <p className="mt-0.5 truncate text-[11px] text-slate-300">
                      {ev.element_label}
                    </p>
                  ) : null}
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowInspector((prev) => !prev)}
          className="cursor-pointer rounded-full border border-slate-300 bg-white/95 px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-lg backdrop-blur transition-colors hover:border-slate-400 hover:bg-slate-50"
        >
          Eventos ({recentEvents.length})
        </button>

        <TrackedLink
          isWhatsApp
          whatsAppContext="Botão Flutuante - WhatsApp"
          elementId="floating_whatsapp_button"
          elementLabel="Botão Flutuante WhatsApp"
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02] hover:bg-emerald-700"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-200 animate-pulse" />
          <span>WhatsApp</span>
        </TrackedLink>
      </div>
    </div>
  );
}
