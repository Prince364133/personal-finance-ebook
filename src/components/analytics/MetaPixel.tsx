"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackMetaEvent } from "@/lib/meta-pixel";

/**
 * Client-side App Router navigation tracker for Meta Pixel.
 * The base snippet loads via beforeInteractive in RootLayout; this fires
 * subsequent PageView events on route changes without duplicating initial load.
 */
export function MetaPixel() {
  const pathname = usePathname();
  const isFirstRouteRef = useRef(true);

  useEffect(() => {
    if (isFirstRouteRef.current) {
      isFirstRouteRef.current = false;
      return;
    }
    trackMetaEvent("PageView");
  }, [pathname]);

  return null;
}
