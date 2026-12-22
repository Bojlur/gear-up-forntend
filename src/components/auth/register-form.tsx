"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Backpack, Store } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { HOME_BY_ROLE } from "@/lib/auth/token";
import { applyServerError } from "@/lib/form-errors";
import { registerSchema, type RegisterValues } from "@/lib/schemas";
import { safeNextPath } from "@/lib/utils";
import { FormError } from "./form-error";

const ROLES = [
  { value: "CUSTOMER", icon: Backpack, title: "Rent gear", note: "Book and pay for equipment" },
  { value: "PROVIDER", icon: Store, title: "List my gear", note: "Rent out what you own" },
] as const;

export function RegisterForm() {
  const params = useSearchParams();
  const next = safeNextPath(params.get("next"));

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: params.get("role") === "PROVIDER" ? "PROVIDER" : "CUSTOMER",
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      phone: "",
      address: "",
    },
  });

  const signUp = useMutation({
    mutationFn: async ({ role, name, email, password, phone, address }: RegisterValues) => {
      await api.auth.register({ role, name, email, password, phone: phone || undefined, address: address || undefined });
      // The API doesn't log new users in, so do it for them. If only this part
      // fails the account still exists, so send them to the login page.
      return api.auth.login({ email, password }).catch(() => null);
    },
    meta: { inlineError: true },
    onSuccess: (user) => window.location.replace(user ? (next ?? HOME_BY_ROLE[user.role]) : "/auth/login"),
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        setError("email", { message: "An account with this email already exists. Log in instead." }, { shouldFocus: true });
      } else {
        applyServerError(error, setError, ["name", "email", "password", "phone", "address"]);
      }
    },
  });

  return (
    <form method="post" noValidate onSubmit={handleSubmit((values) => signUp.mutate(values))} className="flex flex-col gap-5">
      <FormError message={errors.root?.message} />

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">What do you want to do?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {ROLES.map(({ value, icon: Icon, title, note }) => (
            <label
              key={value}
              className="flex cursor-pointer items-start gap-3 rounded-md border border-control p-4 hover:bg-sunken has-checked:border-pine has-checked:bg-pine/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pine"
            >
              <input type="radio" value={value} className="mt-1 size-4 accent-pine" {...register("role")} />
              <span className="flex-1">
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-muted">{note}</span>
              </span>
              <Icon aria-hidden className="size-5 text-pine" />
            </label>
          ))}
        </div>
      </fieldset>

      <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register("name")} />
      <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <PasswordField
          label="Password"
          autoComplete="new-password"
          hint="At least 6 characters"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordField
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Phone (optional)" type="tel" autoComplete="tel" error={errors.phone?.message} {...register("phone")} />
        <TextField
          label="Address (optional)"
          autoComplete="street-address"
          error={errors.address?.message}
          {...register("address")}
        />
      </div>

      <Button type="submit" size="lg" loading={signUp.isPending || signUp.isSuccess}>
        Create account
      </Button>
      <p className="text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={next ? `/auth/login?next=${encodeURIComponent(next)}` : "/auth/login"}
          className="font-semibold text-pine underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
