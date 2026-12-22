import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <section className="mx-auto w-full max-w-md px-4 py-12 sm:py-20">
      <h1 className="mb-8 text-3xl">Log in to GearUp</h1>
      {/* The form reads ?next= from the URL, which is only known at request time. */}
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <LoginForm />
      </Suspense>
    </section>
  );
}
