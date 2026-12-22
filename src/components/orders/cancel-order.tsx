"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { formatRange } from "@/lib/format";
import { keys } from "@/lib/query-keys";
import type { RentalOrder } from "@/lib/types";

/** The API only allows cancelling before the provider confirms. */
export function CancelOrder({ order }: { order: RentalOrder }) {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const cancel = useMutation({
    mutationFn: () => api.rentals.cancel(order.id),
    onSuccess: () => toast.success("Order cancelled"),
    onSettled: () => {
      setOpen(false);
      void client.invalidateQueries({ queryKey: keys.rentals });
      void client.invalidateQueries({ queryKey: keys.gear });
    },
  });

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        Cancel order
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => cancel.mutate()}
        pending={cancel.isPending}
        title="Cancel this order?"
        confirmLabel="Cancel order"
      >
        Your booking for {formatRange(order.startDate, order.endDate)} will be released. You haven&apos;t been charged.
      </ConfirmDialog>
    </>
  );
}
