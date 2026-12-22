"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { api } from "@/lib/api";
import { HOME_BY_ROLE } from "@/lib/auth/token";
import { applyServerError } from "@/lib/form-errors";
import { loginSchema, type LoginValues } from "@/lib/schemas";
import { safeNextPath } from "@/lib/utils";
import { FormError } from "./form-error";

export function LoginForm() {
  // proxy.ts adds ?next= when it stops a guest, so we can send them back there.
  const next = safeNextPath(useSearchParams().get("next"));

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const login = useMutation({
    mutationFn: api.auth.login,
    meta: { inlineError: true },
    // A full page load drops anything cached while the visitor was a guest.
    onSuccess: (user) => window.location.replace(next ?? HOME_BY_ROLE[user.role]),
    onError: (error) => applyServerError(error, setError, ["email", "password"]),
  });

  return (
    // method="post" keeps the password out of the URL if JavaScript hasn't loaded yet.
    <form method="post" noValidate onSubmit={handleSubmit((values) => login.mutate(values))} className="flex flex-col gap-5">
      {next && !errors.root && <p className="text-sm text-muted">Log in to continue to the page you opened.</p>}
      <FormError message={errors.root?.message} />
      <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <Button type="submit" size="lg" loading={login.isPending || login.isSuccess}>
        Log in
      </Button>
      <p className="text-sm text-muted">
        New to GearUp?{" "}
        <Link
          href={next ? `/auth/register?next=${encodeURIComponent(next)}` : "/auth/register"}
          className="font-semibold text-pine underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
