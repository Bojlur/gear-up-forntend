"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { FormError } from "@/components/auth/form-error";
import { Button } from "@/components/ui/button";
import { TextAreaField } from "@/components/ui/field";
import { api } from "@/lib/api";
import { applyServerError } from "@/lib/form-errors";
import { keys } from "@/lib/query-keys";
import { reviewSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";

type Input = z.input<typeof reviewSchema>;
type Output = z.output<typeof reviewSchema>;

export function ReviewForm({ gearItemId, rentalOrderId, gearName }: { gearItemId: string; rentalOrderId: string; gearName: string }) {
  const client = useQueryClient();
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<Input, unknown, Output>({ resolver: zodResolver(reviewSchema), defaultValues: { rating: null, comment: "" } });
  const rating = Number(useWatch({ control, name: "rating" }));

  const submit = useMutation({
    mutationFn: ({ rating, comment }: Output) =>
      api.reviews.create({ gearItemId, rentalOrderId, rating, comment: comment || undefined }),
    meta: { inlineError: true },
    onSuccess: () => {
      toast.success("Thanks for your review");
      return client.invalidateQueries({ queryKey: keys.reviews(gearItemId) });
    },
    onError: (error) => applyServerError(error, setError, ["rating", "comment"]),
  });

  return (
    <form noValidate onSubmit={handleSubmit((values) => submit.mutate(values))} className="flex flex-col gap-4">
      <FormError message={errors.root?.message} />
      <fieldset>
        <legend className="mb-1 text-sm font-medium">How was {gearName}?</legend>
        <div className="-ml-2 flex">
          {[1, 2, 3, 4, 5].map((star) => (
            <label
              key={star}
              className="relative cursor-pointer rounded-md p-2 has-focus-visible:outline-2 has-focus-visible:outline-pine"
            >
              <input type="radio" value={star} className="sr-only" {...register("rating")} />
              <span className="sr-only">
                {star} {star === 1 ? "star" : "stars"}
              </span>
              <Star aria-hidden className={cn("size-7", star <= rating ? "fill-blaze text-blaze" : "text-control")} />
            </label>
          ))}
        </div>
        {errors.rating && (
          <p role="alert" className="text-sm text-danger">
            {errors.rating.message}
          </p>
        )}
      </fieldset>
      <TextAreaField
        label="Comment (optional)"
        hint="What should the next person know?"
        error={errors.comment?.message}
        {...register("comment")}
      />
      <Button type="submit" className="self-start" loading={submit.isPending}>
        Post review
      </Button>
    </form>
  );
}
