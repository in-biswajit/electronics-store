"use client";

import { createContext, useContext } from "react";
import type { StoreSettingsDTO } from "@/types";

const StoreSettingsContext = createContext<StoreSettingsDTO | null>(null);

/** Populated once in the root layout (Server Component) and read by any client component
 * that needs the store phone/WhatsApp number, address, or social links. */
export function StoreSettingsProvider({
  settings,
  children,
}: {
  settings: StoreSettingsDTO;
  children: React.ReactNode;
}) {
  return (
    <StoreSettingsContext.Provider value={settings}>{children}</StoreSettingsContext.Provider>
  );
}

export function useStoreSettings(): StoreSettingsDTO {
  const ctx = useContext(StoreSettingsContext);
  if (!ctx) throw new Error("useStoreSettings must be used within a StoreSettingsProvider");
  return ctx;
}
