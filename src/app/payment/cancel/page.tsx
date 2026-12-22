import { CircleX } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResult } from "@/components/payment/result";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Payment cancelled" };

type Props = PageProps<"/payment/cancel">;

export default function PaymentCancelPage({ searchParams }: Props) {
  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-16 sm:py-24">
      <Suspense fallback={<Skeleton className="h-60 w-full" />}>
        <Cancelled searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Cancelled({ searchParams }: Pick<Props, "searchParams">) {
  const { rentalOrderId } = await searchParams;
  return (
    <PaymentResult
      icon={CircleX}
      tone="neutral"
      title="You left before paying"
      actions={
        <>
          {typeof rentalOrderId === "string" && rentalOrderId && (
            <ButtonLink href={`/dashboard/customer/orders/${encodeURIComponent(rentalOrderId)}/pay`}>Try again</ButtonLink>
          )}
          <ButtonLink href="/dashboard/customer" variant="outline">
            My rentals
          </ButtonLink>
        </>
      }
    >
      No money was taken. Your order is still confirmed, so you can pay whenever you&apos;re ready.
    </PaymentResult>
  );
}
