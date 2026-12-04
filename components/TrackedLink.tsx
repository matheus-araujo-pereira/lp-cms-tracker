"use client";

import type { ReactNode } from "react";
import { useTracking } from "@/components/TrackingProvider";

interface TrackedLinkProps {
  href?: string;
  isWhatsApp?: boolean;
  whatsAppMessage?: string;
  whatsAppContext?: string;
  eventName?: string;
  elementId: string;
  elementLabel: string;
  metadata?: Record<string, unknown>;
  className?: string;
  children: ReactNode;
}

export function TrackedLink({
  href = "#contato",
  isWhatsApp = false,
  whatsAppMessage,
  whatsAppContext,
  eventName,
  elementId,
  elementLabel,
  metadata,
  className,
  children,
}: TrackedLinkProps) {
  const { track, getWhatsAppHref } = useTracking();

  const resolvedHref = isWhatsApp
    ? getWhatsAppHref({
        customMessage: whatsAppMessage,
        contextLabel: whatsAppContext,
      })
    : href;

  const isExternal =
    isWhatsApp ||
    resolvedHref.startsWith("http://") ||
    resolvedHref.startsWith("https://");

  const resolvedEventName =
    eventName ?? (isWhatsApp ? "whatsapp_click" : "cta_click");

  function handleClick() {
    void track({
      event_name: resolvedEventName,
      element_id: elementId,
      element_label: elementLabel,
      target_url: resolvedHref,
      metadata: {
        channel: isWhatsApp ? "whatsapp" : "cta",
        ...(whatsAppContext ? { context: whatsAppContext } : {}),
        ...(metadata ?? {}),
      },
    });
  }

  return (
    <a
      href={resolvedHref}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      onClick={handleClick}
      className={className}
    >
      {children}
    </a>
  );
}
