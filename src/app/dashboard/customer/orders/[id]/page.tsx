import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OrderDetails, OrderDetailsSkeleton } from "@/components/orders/order-details";

export const metadata: Metadata = { title: "Order details" };

type Props = PageProps<"/dashboard/customer/orders/[id]">;

export default function OrderPage({ params }: Props) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/dashboard/customer" className="mb-6 inline-block text-sm text-muted hover:text-ink hover:underline">
        Back to my rentals
      </Link>
      <Suspense fallback={<OrderDetailsSkeleton />}>
        <Order params={params} />
      </Suspense>
    </div>
  );
}

async function Order({ params }: Pick<Props, "params">) {
  const { id } = await params;
  return <OrderDetails id={id} />;
}
