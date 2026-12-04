import Script from "next/script";
import { sanitizeTrackingId } from "@/lib/tracking";

interface TrackingScriptsProps {
  metaPixelId: string | null;
  gaMeasurementId: string | null;
  datalayerEnabled: boolean;
}

export function TrackingScripts({
  metaPixelId,
  gaMeasurementId,
  datalayerEnabled,
}: TrackingScriptsProps) {
  const safeGaId = sanitizeTrackingId(gaMeasurementId);
  const safePixelId = sanitizeTrackingId(metaPixelId);

  return (
    <>
      {datalayerEnabled ? (
        <Script id="init-datalayer" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];`}
        </Script>
      ) : null}

      {safeGaId ? (
        <>
          <Script
            id="ga4-loader"
            src={`https://www.googletagmanager.com/gtag/js?id=${safeGaId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              window.gtag = window.gtag || gtag;
              window.gtag('js', new Date());
              window.gtag('config', '${safeGaId}', { send_page_view: false });
            `}
          </Script>
        </>
      ) : null}

      {safePixelId ? (
        <Script id="meta-pixel-init" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${safePixelId}');
          `}
        </Script>
      ) : null}
    </>
  );
}
