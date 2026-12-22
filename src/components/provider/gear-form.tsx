"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PackageX, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/auth/form-error";
import { GearImage } from "@/components/gear/gear-image";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/feedback";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { useProviderGear } from "@/hooks/use-provider";
import { api } from "@/lib/api";
import { applyServerError } from "@/lib/form-errors";
import { changedFields, toFormValues, toGearInput } from "@/lib/gear-form";
import { keys } from "@/lib/query-keys";
import { gearSchema, type GearFormInput, type GearFormValues } from "@/lib/schemas";
import type { Gear } from "@/lib/types";

const SAVE_GEAR = ["save-gear"];
const DASHBOARD = "/dashboard/provider";

/** Next.js keeps visited pages alive in the background. This key gives a clean form on each visit. */
function useVisitKey() {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((value) => value + 1), []);
  return visit;
}

export function NewGear() {
  return <GearForm key={useVisitKey()} />;
}

export function EditGear({ id }: { id: string }) {
  const visit = useVisitKey();
  // Reading from the provider's own list means other people's gear is simply not found.
  const { data, error, isPending, isError, refetch } = useProviderGear();
  if (isPending) return <TableSkeleton />;
  if (isError) return <ErrorState title="Your gear didn't load" error={error} onRetry={() => void refetch()} />;
  const gear = data.find((item) => item.id === id);
  if (!gear) {
    return (
      <EmptyState icon={PackageX} title="Gear not found" action={<ButtonLink href={DASHBOARD}>See my inventory</ButtonLink>}>
        It may have been deleted, or it belongs to another provider.
      </EmptyState>
    );
  }
  return <GearForm key={visit} gear={gear} />;
}

function GearForm({ gear }: { gear?: Gear }) {
  const router = useRouter();
  const client = useQueryClient();
  const categories = useQuery({ queryKey: keys.categories, queryFn: api.categories.list, staleTime: 5 * 60_000 });
  const rentedOut = gear ? gear.stock - gear.availableStock : 0;

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<GearFormInput, unknown, GearFormValues>({
    resolver: zodResolver(gearSchema),
    defaultValues: toFormValues(gear),
  });
  const images = useFieldArray({ control, name: "images" });
  const specs = useFieldArray({ control, name: "specifications" });
  const previews = useWatch({ control, name: "images" });

  const save = useMutation({
    mutationKey: SAVE_GEAR,
    mutationFn: async (values: GearFormValues) => {
      const input = toGearInput(values, gear);
      if (!gear) return api.provider.createGear(input);
      const changes = changedFields(gear, input);
      return Object.keys(changes).length > 0 ? api.provider.updateGear(gear.id, changes) : gear;
    },
    meta: { inlineError: true },
    onSuccess: async (saved) => {
      void client.invalidateQueries({ queryKey: keys.gear });
      await client.invalidateQueries({ queryKey: keys.providerGear });
      toast.success(gear ? `${saved.name} saved` : `${saved.name} added to your inventory`);
      router.push(DASHBOARD);
    },
    onError: (error) =>
      applyServerError(error, setError, ["name", "description", "brand", "categoryId", "pricePerDay", "stock"]),
  });

  const submit = (values: GearFormValues) => {
    if (values.stock < rentedOut) {
      setError("stock", { message: `${rentedOut} are booked right now, so keep at least ${rentedOut}` }, { shouldFocus: true });
      return;
    }
    // Ignore a fast second click, which would add the item twice.
    if (client.isMutating({ mutationKey: SAVE_GEAR }) === 0) save.mutate(values);
  };

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-10">
      <FormError message={errors.root?.message} />

      <section className="flex flex-col gap-5">
        <TextField label="Name" error={errors.name?.message} {...register("name")} />
        <TextAreaField
          label="Description"
          hint="Condition, what's included, who it suits"
          error={errors.description?.message}
          {...register("description")}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            // Remount once the options exist, or the browser can't show the saved choice.
            key={categories.data ? "ready" : "loading"}
            label="Category"
            error={errors.categoryId?.message ?? (categories.isError ? "Categories didn't load. Refresh the page." : undefined)}
            {...register("categoryId")}
          >
            <option value="">Choose one</option>
            {categories.data?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </SelectField>
          <TextField label="Brand (optional)" error={errors.brand?.message} {...register("brand")} />
          <TextField
            label="Price per day (USD)"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            error={errors.pricePerDay?.message}
            {...register("pricePerDay")}
          />
          <TextField
            label="How many you have"
            type="number"
            inputMode="numeric"
            min={1}
            hint={rentedOut > 0 ? `${rentedOut} booked right now` : undefined}
            error={errors.stock?.message}
            {...register("stock")}
          />
        </div>
        <label className="flex items-center gap-3 text-sm font-medium">
          <input type="checkbox" className="size-5 accent-pine" {...register("isAvailable")} />
          Listed and open for booking
        </label>
      </section>

      <section>
        <h2 className="text-xl">Photos</h2>
        <p className="mt-1 mb-4 text-sm text-muted">Paste links to your photos. The first one is the cover.</p>
        <ul className="flex flex-col gap-4">
          {images.fields.map((field, index) => (
            <li key={field.id} className="flex items-start gap-3">
              <div className="relative h-[4.375rem] w-24 shrink-0 overflow-hidden rounded-md border border-line bg-sunken">
                <GearImage src={previews[index]?.url} alt={`Preview of photo ${index + 1}`} sizes="6rem" />
              </div>
              <div className="min-w-0 flex-1">
                <TextField
                  label={`Photo ${index + 1} link`}
                  type="url"
                  placeholder="https://"
                  error={errors.images?.[index]?.url?.message}
                  {...register(`images.${index}.url`)}
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="mt-7"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => images.remove(index)}
              >
                <X aria-hidden className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => images.append({ url: "" })}>
          <Plus aria-hidden className="size-4" /> Add photo
        </Button>
      </section>

      <section>
        <h2 className="text-xl">Specifications</h2>
        <p className="mt-1 mb-4 text-sm text-muted">Optional details, such as Weight: 2.4 kg.</p>
        <ul className="flex flex-col gap-4">
          {specs.fields.map((field, index) => (
            <li key={field.id} className="flex items-start gap-3">
              <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
                <TextField
                  label={`Detail ${index + 1} name`}
                  error={errors.specifications?.[index]?.key?.message}
                  {...register(`specifications.${index}.key`)}
                />
                <TextField
                  label={`Detail ${index + 1} value`}
                  error={errors.specifications?.[index]?.value?.message}
                  {...register(`specifications.${index}.value`)}
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="mt-7"
                aria-label={`Remove detail ${index + 1}`}
                onClick={() => specs.remove(index)}
              >
                <X aria-hidden className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => specs.append({ key: "", value: "" })}>
          <Plus aria-hidden className="size-4" /> Add detail
        </Button>
      </section>

      <div className="flex flex-wrap gap-3 border-t border-line pt-6">
        <Button type="submit" size="lg" loading={save.isPending || save.isSuccess}>
          {gear ? "Save changes" : "Add gear"}
        </Button>
        <ButtonLink href={DASHBOARD} variant="outline" size="lg">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
