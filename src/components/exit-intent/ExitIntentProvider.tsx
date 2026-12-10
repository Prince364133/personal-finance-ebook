"use client";

import { usePathname } from "next/navigation";
import { ExitIntentModal } from "./ExitIntentModal";

export function ExitIntentProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const showExitIntent =
    !pathname.startsWith("/thank-you") &&
    !pathname.startsWith("/checkout") &&
    !pathname.startsWith("/reader");

  return (
    <>
      {children}
      {showExitIntent && <ExitIntentModal />}
    </>
  );
}
