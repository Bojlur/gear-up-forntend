"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { RENTAL_STATUS } from "@/lib/order-status";
import { keys } from "@/lib/query-keys";
import type { Gear, RentalOrder, RentalStatus } from "@/lib/types";

export function useProviderGear() {
  return useQuery({ queryKey: keys.providerGear, queryFn: api.provider.gear });
}

export function useProviderOrders() {
  // Customers place and pay for orders at any time, so look again every minute.
  return useQuery({ queryKey: keys.providerOrders, queryFn: api.provider.orders, refetchInterval: 60_000 });
}

/**
 * Optimistic update: the row changes the moment the button is pressed. If the
 * server refuses, the old list is put back and the error is shown as a toast.
 */
export function useSetOrderStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: RentalStatus }) => api.provider.setOrderStatus(id, status),
    onMutate: async ({ id, status }) => {
      await client.cancelQueries({ queryKey: keys.providerOrders });
      const previous = client.getQueryData<RentalOrder[]>(keys.providerOrders);
      client.setQueryData<RentalOrder[]>(keys.providerOrders, (orders) =>
        orders?.map((order) => (order.id === id ? { ...order, status } : order)),
      );
      return { previous };
    },
    onSuccess: (_order, { status }) => toast.success(`Order updated: ${RENTAL_STATUS[status].label.toLowerCase()}`),
    onError: (_error, _variables, result) => client.setQueryData(keys.providerOrders, result?.previous),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: keys.providerOrders });
      // Returned units go back into stock.
      void client.invalidateQueries({ queryKey: keys.providerGear });
    },
  });
}

/** Shows or hides a listing, also optimistically. */
export function useSetAvailability() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) => api.provider.updateGear(id, { isAvailable }),
    onMutate: async ({ id, isAvailable }) => {
      await client.cancelQueries({ queryKey: keys.providerGear });
      const previous = client.getQueryData<Gear[]>(keys.providerGear);
      client.setQueryData<Gear[]>(keys.providerGear, (items) =>
        items?.map((gear) => (gear.id === id ? { ...gear, isAvailable } : gear)),
      );
      return { previous };
    },
    onSuccess: (gear) => toast.success(gear.isAvailable ? `${gear.name} is listed` : `${gear.name} is hidden`),
    onError: (_error, _variables, result) => client.setQueryData(keys.providerGear, result?.previous),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: keys.providerGear });
      void client.invalidateQueries({ queryKey: keys.gear });
    },
  });
}
