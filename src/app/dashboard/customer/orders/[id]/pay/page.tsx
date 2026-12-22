import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OrderDetailsSkeleton } from "@/components/orders/order-details";
import { PayOrder } from "@/components/payment/pay-order";

export const metadata: Metadata = { title: "Pay for your rental" };

type Props = PageProps<"/dashboard/customer/orders/[id]/pay">;

export default function PayPage({ params }: Props) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/dashboard/customer" className="mb-6 inline-block text-sm text-muted hover:text-ink hover:underline">
        Back to my rentals
      </Link>
      <Suspense fallback={<OrderDetailsSkeleton />}>
        <Pay params={params} />
      </Suspense>
    </div>
  );
}

async function Pay({ params }: Pick<Props, "params">) {
  const { id } = await params;
  return <PayOrder id={id} />;
}
