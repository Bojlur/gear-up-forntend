"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DayRange } from "@/components/ui/date-range-picker";
import type { Gear } from "@/lib/types";

export interface BagItem {
  gearItemId: string;
  name: string;
  image: string | null;
  pricePerDay: number;
  availableStock: number;
  quantity: number;
}

interface RentalBag {
  items: BagItem[];
  /** One date range covers the whole order, as the rentals API expects. */
  range: DayRange;
  add: (gear: Gear, quantity: number, range: DayRange) => void;
  setQuantity: (gearItemId: string, quantity: number) => void;
  setRange: (range: DayRange) => void;
  remove: (gearItemId: string) => void;
  clear: () => void;
}

export const useRentalBag = create<RentalBag>()(
  persist(
    (set) => ({
      items: [],
      range: {},
      add: (gear, quantity, range) =>
        set((state) => ({
          range,
          items: [
            ...state.items.filter((item) => item.gearItemId !== gear.id),
            {
              gearItemId: gear.id,
              name: gear.name,
              image: gear.images[0] ?? null,
              pricePerDay: Number(gear.pricePerDay),
              availableStock: gear.availableStock,
              quantity,
            },
          ],
        })),
      setQuantity: (gearItemId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.gearItemId === gearItemId
              ? { ...item, quantity: Math.min(Math.max(1, quantity), item.availableStock) }
              : item,
          ),
        })),
      setRange: (range) => set({ range }),
      remove: (gearItemId) => set((state) => ({ items: state.items.filter((item) => item.gearItemId !== gearItemId) })),
      clear: () => set({ items: [], range: {} }),
    }),
    // Rehydrated by <SiteHeader> after mount so server and client HTML match.
    { name: "gearup-bag", skipHydration: true },
  ),
);

/** False until the saved bag has been read, so pages don't flash "empty". */
export function useBagReady() {
  return useSyncExternalStore(
    (notify) => useRentalBag.persist.onFinishHydration(notify),
    () => useRentalBag.persist.hasHydrated(),
    () => false,
  );
}
