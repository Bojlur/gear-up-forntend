import type { Metadata } from "next";
import { Suspense } from "react";
import { Checkout, CheckoutSkeleton } from "@/components/checkout/checkout";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl sm:text-4xl">Checkout</h1>
      <Suspense fallback={<CheckoutSkeleton />}>
        <Checkout />
      </Suspense>
    </section>
  );
}
