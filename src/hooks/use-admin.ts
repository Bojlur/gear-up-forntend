"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { keys } from "@/lib/query-keys";
import type { UserStatus } from "@/lib/types";

/** Filters plus page number. Changing any filter goes back to page 1. */
export function useListQuery<T extends Record<string, string>>(initial: T) {
  const [query, setQuery] = useState<T & { page: number }>({ ...initial, page: 1 });
  return {
    query,
    setFilter: (change: Partial<T>) => setQuery((current) => ({ ...current, ...change, page: 1 })),
    setPage: (page: number) => setQuery((current) => ({ ...current, page })),
  };
}

export function useAdminUsers(query: { search: string; role: string; status: string; page: number }) {
  return useQuery({
    queryKey: keys.adminList("users", query),
    queryFn: () => api.admin.users(query),
    placeholderData: keepPreviousData,
  });
}

export function useAdminGear(query: { search: string; category: string; page: number }) {
  return useQuery({
    queryKey: keys.adminList("gear", query),
    queryFn: () => api.admin.gear(query),
    placeholderData: keepPreviousData,
  });
}

export function useAdminRentals(query: { status: string; page: number }) {
  return useQuery({
    queryKey: keys.adminList("rentals", query),
    queryFn: () => api.admin.rentals(query),
    placeholderData: keepPreviousData,
  });
}

/** The API has no statistics endpoint, but every list reports its total, so ask for one row of each. */
export function usePlatformTotals() {
  return useQuery({
    queryKey: keys.adminList("totals", {}),
    queryFn: async () => {
      const [users, suspended, gear, listed, rentals, out] = await Promise.all([
        api.admin.users({ limit: 1 }),
        api.admin.users({ limit: 1, status: "SUSPENDED" }),
        api.admin.gear({ limit: 1 }),
        api.gear.list({ limit: 1 }),
        api.admin.rentals({ limit: 1 }),
        api.admin.rentals({ limit: 1, status: "PICKED_UP" }),
      ]);
      return {
        users: users.meta.total,
        suspended: suspended.meta.total,
        gear: gear.meta.total,
        listed: listed.meta.total,
        rentals: rentals.meta.total,
        out: out.meta.total,
      };
    },
  });
}

export function useSetUserStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: UserStatus }) => api.admin.setUserStatus(id, status),
    onSuccess: (user) => {
      toast.success(user.status === "ACTIVE" ? `${user.name} can use GearUp again` : `${user.name} is suspended`);
      return client.invalidateQueries({ queryKey: keys.admin });
    },
  });
}
