"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { keys } from "@/lib/query-keys";
import { useRentalBag } from "@/store/rental-bag";

/** The logged-in user, or null for a guest. */
export function useSession() {
  return useQuery({
    queryKey: keys.me,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      try {
        return await api.auth.me();
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        if (error instanceof ApiError && error.status === 403) {
          // The account was suspended while logged in.
          toast.error(error.message, { id: "suspended", duration: 10_000 });
          return null;
        }
        throw error;
      }
    },
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: api.auth.logout,
    onSuccess: () => {
      useRentalBag.getState().clear();
      client.clear();
      // A full navigation also drops any prefetched pages of the old session.
      window.location.assign("/");
    },
  });
}
