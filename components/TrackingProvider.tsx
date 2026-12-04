"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import {
  buildWhatsAppUrl,
  dispatchTrackingEvent,
  EMPTY_UTMS,
  getClientUtmSnapshot,
  readUtmParams,
  subscribeUtmChanges,
  type DispatchedTrackingEvent,
  type TrackEventPayload,
} from "@/lib/tracking";
import type { TrackingConfig, UtmParams } from "@/lib/types";

interface TrackingContextValue {
  config: TrackingConfig;
  utms: UtmParams;
  recentEvents: DispatchedTrackingEvent[];
  track: (payload: TrackEventPayload) => Promise<void>;
  getWhatsAppHref: (options?: {
    customMessage?: string;
    contextLabel?: string;
  }) => string;
}

const TrackingContext = createContext<TrackingContextValue | null>(null);

interface TrackingProviderProps {
  config: TrackingConfig;
  children: ReactNode;
}

export function TrackingProvider({ config, children }: TrackingProviderProps) {
  const utms = useSyncExternalStore(
    subscribeUtmChanges,
    getClientUtmSnapshot,
    () => EMPTY_UTMS
  );
  const [recentEvents, setRecentEvents] = useState<DispatchedTrackingEvent[]>(
    []
  );
  const pageViewSentRef = useRef(false);

  const track = useCallback(
    async (payload: TrackEventPayload) => {
      const currentUtms = readUtmParams();
      const dispatched = await dispatchTrackingEvent(
        payload,
        config,
        currentUtms
      );

      setRecentEvents((prev) => [dispatched, ...prev].slice(0, 12));
    },
    [config]
  );

  useEffect(() => {
    if (!pageViewSentRef.current) {
      pageViewSentRef.current = true;
      const resolvedUtms = readUtmParams();
      void dispatchTrackingEvent(
        {
          event_name: "page_view",
          element_id: "landing_page",
          element_label: document.title || "Landing Page",
          target_url: window.location.pathname + window.location.search,
        },
        config,
        resolvedUtms
      ).then((dispatched) => {
        setRecentEvents((prev) => [dispatched, ...prev].slice(0, 12));
      });
    }
  }, [config]);

  const getWhatsAppHref = useCallback(
    (options?: { customMessage?: string; contextLabel?: string }) =>
      buildWhatsAppUrl({
        phoneNumber: config.whatsappNumber,
        defaultMessage: config.whatsappDefaultMsg,
        customMessage: options?.customMessage,
        contextLabel: options?.contextLabel,
        utms,
      }),
    [config.whatsappDefaultMsg, config.whatsappNumber, utms]
  );

  const value = useMemo<TrackingContextValue>(
    () => ({
      config,
      utms,
      recentEvents,
      track,
      getWhatsAppHref,
    }),
    [config, utms, recentEvents, track, getWhatsAppHref]
  );

  return (
    <TrackingContext.Provider value={value}>
      {children}
    </TrackingContext.Provider>
  );
}

export function useTracking(): TrackingContextValue {
  const ctx = useContext(TrackingContext);
  if (!ctx) {
    throw new Error("useTracking deve ser usado dentro de <TrackingProvider>.");
  }
  return ctx;
}

export function useTrackSectionView(
  ref: RefObject<HTMLElement | null>,
  options: {
    eventName: string;
    elementId: string;
    elementLabel: string;
  }
) {
  const { track } = useTracking();
  const seenRef = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || seenRef.current || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !seenRef.current) {
            seenRef.current = true;
            void track({
              event_name: options.eventName,
              element_id: options.elementId,
              element_label: options.elementLabel,
            });
            observer.disconnect();
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [options.elementId, options.elementLabel, options.eventName, ref, track]);
}
