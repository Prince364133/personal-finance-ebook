"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export function NonReaderChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/reader")) {
    return null;
  }
  return <>{children}</>;
}
