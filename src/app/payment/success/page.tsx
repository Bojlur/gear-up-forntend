import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmingPayment, PaymentSuccess } from "@/components/payment/payment-success";

export const metadata: Metadata = { title: "Payment" };

export default function PaymentSuccessPage() {
  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-16 sm:py-24">
      <Suspense fallback={<ConfirmingPayment />}>
        <PaymentSuccess />
      </Suspense>
    </section>
  );
}
