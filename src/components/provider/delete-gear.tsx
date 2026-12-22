"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { keys } from "@/lib/query-keys";
import type { Gear } from "@/lib/types";

export function DeleteGear({ gear }: { gear: Gear }) {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const remove = useMutation({
    mutationFn: async () => {
      try {
        await api.provider.deleteGear(gear.id);
      } catch (error) {
        // Finished orders still point at this gear, and the database protects them.
        // The API reports that as a vague 400, so explain what to do instead.
        if (error instanceof ApiError && error.status === 400) {
          throw new ApiError("This gear is part of past orders, so it can't be deleted. Hide it instead.", 400);
        }
        throw error;
      }
    },
    meta: { inlineError: true },
    onSuccess: () => {
      setOpen(false);
      toast.success(`${gear.name} deleted`);
      void client.invalidateQueries({ queryKey: keys.gear });
      return client.invalidateQueries({ queryKey: keys.providerGear });
    },
  });
  const close = () => {
    setOpen(false);
    remove.reset();
  };

  return (
    <>
      <Button variant="ghost" size="icon" aria-label={`Delete ${gear.name}`} onClick={() => setOpen(true)}>
        <Trash2 aria-hidden className="size-4 text-danger" />
      </Button>
      <ConfirmDialog
        open={open}
        onClose={close}
        onConfirm={() => remove.mutate()}
        pending={remove.isPending}
        error={remove.error}
        title={`Delete ${gear.name}?`}
        confirmLabel="Delete gear"
      >
        The listing and its reviews are removed for good. To stop new bookings for a while, hide it instead.
      </ConfirmDialog>
    </>
  );
}
