import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <section className="mx-auto w-full max-w-xl px-4 py-12 sm:py-16">
      <h1 className="mb-8 text-3xl">Create your account</h1>
      <Suspense fallback={<Skeleton className="h-[36rem] w-full" />}>
        <RegisterForm />
      </Suspense>
    </section>
  );
}
