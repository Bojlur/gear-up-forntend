"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FormError } from "@/components/auth/form-error";
import { OrderDetailsSkeleton } from "@/components/orders/order-details";
import { OrderSummary } from "@/components/orders/order-summary";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/feedback";
import { api } from "@/lib/api";
import { ApiError, errorMessage } from "@/lib/api-error";
import { money } from "@/lib/format";
import { keys } from "@/lib/query-keys";
import type { RentalOrder } from "@/lib/types";

const START_PAYMENT = ["start-payment"];

/**
 * Looks for an earlier Stripe session of this order that was in fact paid, e.g.
 * the customer closed the tab before Stripe sent them back. Without this check
 * they would be asked to pay a second time.
 */
async function findPaidSession(orderId: string) {
  const order = await api.rentals.byId(orderId);
  const open = order.payments.filter((payment) => payment.method === "STRIPE" && payment.status === "PENDING");
  const results = await Promise.all(
    open.map((payment) =>
      api.payments.confirm(payment.transactionId).then(
        () => payment.transactionId,
        (error: unknown) => {
          // 400 means "not paid". Anything else is unknown, so don't risk charging twice.
          if (error instanceof ApiError && error.status === 400) return null;
          throw error;
        },
      ),
    ),
  );
  return results.find((sessionId) => sessionId !== null) ?? null;
}

export function PayOrder({ id }: { id: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const { data: order, error, isPending, refetch } = useQuery({
    queryKey: keys.rental(id),
    queryFn: () => api.rentals.byId(id),
    // Always check the status again before offering to pay.
    staleTime: 0,
  });

  const pay = useMutation({
    mutationKey: START_PAYMENT,
    mutationFn: async () => {
      const paidSession = await findPaidSession(id);
      if (paidSession) return { paidSession };
      const { paymentUrl } = await api.payments.create(id);
      return { paymentUrl };
    },
    meta: { inlineError: true },
    onSuccess: (result) => {
      if (result.paidSession) router.push(`/payment/success?session_id=${encodeURIComponent(result.paidSession)}`);
      else if (result.paymentUrl) window.location.assign(result.paymentUrl);
    },
    // For example: it was paid in another tab. Show the current status.
    onError: () => void refetch(),
  });

  // The browser can bring this page back exactly as it was left when the
  // customer presses Back on Stripe, so un-stick the loading button.
  const { reset } = pay;
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => event.persisted && reset();
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener("pageshow", onShow);
      reset();
    };
  }, [reset]);

  if (isPending) return <OrderDetailsSkeleton />;
  if (!order) return <ErrorState title="This order didn't load" error={error} onRetry={() => void refetch()} />;
  if (order.status !== "CONFIRMED") return <NotPayable order={order} />;

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl sm:text-4xl">Pay for your rental</h1>
      <OrderSummary order={order} />
      <div className="flex flex-col items-start gap-4">
        <FormError message={pay.error ? errorMessage(pay.error) : undefined} />
        <Button
          variant="accent"
          size="lg"
          loading={pay.isPending || pay.isSuccess}
          onClick={() => {
            if (client.isMutating({ mutationKey: START_PAYMENT }) === 0) pay.mutate();
          }}
        >
          Pay {money(order.totalAmount)} with Stripe
        </Button>
        <p className="flex items-start gap-2 text-sm text-muted">
          <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
          You&apos;ll enter your card on Stripe&apos;s secure page. GearUp never sees your card number.
        </p>
      </div>
    </div>
  );
}

function NotPayable({ order }: { order: RentalOrder }) {
  const { title, text } =
    order.status === "PLACED"
      ? { title: "Not ready to pay yet", text: "The provider has to confirm your dates first. Check back soon." }
      : order.status === "CANCELLED"
        ? { title: "This order was cancelled", text: "There is nothing to pay." }
        : { title: "This order is already paid", text: "You don't need to do anything else here." };
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-3xl">{title}</h1>
      <p className="text-muted">{text}</p>
      <ButtonLink href={`/dashboard/customer/orders/${order.id}`}>View order</ButtonLink>
    </div>
  );
}
