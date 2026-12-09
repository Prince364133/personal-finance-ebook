export const META_PIXEL_ID = "1134798476127191";

export const META_PIXEL_IDS = [META_PIXEL_ID] as const;

export const META_PIXEL_INIT_SNIPPET = `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`;

export const META_PIXEL_NOSCRIPT_HTML = `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1" />`;

export type MetaPixelEvent =
  | "PageView"
  | "ViewContent"
  | "InitiateCheckout"
  | "Lead"
  | "AddPaymentInfo"
  | "Purchase";

type FbqFunction = {
  (
    command: "track" | "trackCustom",
    eventName: string,
    params?: Record<string, unknown>,
    options?: { eventID?: string },
  ): void;
  (command: "init", pixelId: string): void;
};

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
  }
}

const firedPurchaseIdsInMemory = new Set<string>();

export function buildPurchaseEventId(orderId: string): string {
  return `purchase_${orderId.trim()}`;
}

export function clearPurchaseDedupeMemoryForTests(): void {
  firedPurchaseIdsInMemory.clear();
}

/**
 * Safely dispatches a Meta Pixel conversion or funnel event.
 * Never throws when the script is blocked by adblockers or SSR.
 */
export function trackMetaEvent(
  eventName: MetaPixelEvent,
  params?: Record<string, unknown>,
  options?: { eventID?: string },
): void {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.fbq === "function") {
      if (options?.eventID) {
        window.fbq("track", eventName, params ?? {}, {
          eventID: options.eventID,
        });
      } else if (params) {
        window.fbq("track", eventName, params);
      } else {
        window.fbq("track", eventName);
      }
    }
  } catch {
    // Non-fatal analytics guard
  }
}

/**
 * Fires a Meta Pixel Purchase event at most once per orderId across reloads,
 * duplicate redirects, and React remounts using localStorage + sessionStorage + eventID.
 */
export function trackPurchaseOnce(
  orderId: string,
  params: Record<string, unknown>,
): { fired: boolean; eventID: string } {
  const cleanOrderId = orderId.trim();
  const eventID = buildPurchaseEventId(cleanOrderId);

  if (typeof window === "undefined" || !cleanOrderId) {
    return { fired: false, eventID };
  }

  const storageKey = `purchase_fired_${cleanOrderId}`;

  if (firedPurchaseIdsInMemory.has(cleanOrderId)) {
    return { fired: false, eventID };
  }

  try {
    if (
      window.localStorage?.getItem(storageKey) === "true" ||
      window.sessionStorage?.getItem(storageKey) === "true"
    ) {
      firedPurchaseIdsInMemory.add(cleanOrderId);
      return { fired: false, eventID };
    }
  } catch {
    // Storage access may be restricted in private browsing contexts
  }

  if (typeof window.fbq !== "function") {
    return { fired: false, eventID };
  }

  firedPurchaseIdsInMemory.add(cleanOrderId);
  try {
    window.localStorage?.setItem(storageKey, "true");
    window.sessionStorage?.setItem(storageKey, "true");
  } catch {
    // Ignore storage quota/privacy mode failures; in-memory guard remains active
  }

  trackMetaEvent("Purchase", params, { eventID });
  console.log("Purchase fired", eventID);
  return { fired: true, eventID };
}
