import type { GearInput } from "./api";
import type { GearFormInput, GearFormValues } from "./schemas";
import type { Gear } from "./types";

const asText = (value: unknown) => (value !== null && typeof value === "object" ? JSON.stringify(value) : String(value));

export function toFormValues(gear?: Gear): GearFormInput {
  return {
    name: gear?.name ?? "",
    description: gear?.description ?? "",
    brand: gear?.brand ?? "",
    categoryId: gear?.categoryId ?? "",
    pricePerDay: gear ? Number(gear.pricePerDay) : "",
    stock: gear?.stock ?? 1,
    isAvailable: gear?.isAvailable ?? true,
    images: gear?.images.map((url) => ({ url })) ?? [{ url: "" }],
    specifications: Object.entries(gear?.specifications ?? {}).map(([key, value]) => ({ key, value: asText(value) })),
  };
}

export function toGearInput(values: GearFormValues, original?: Gear): GearInput {
  const before = original?.specifications ?? {};
  return {
    ...values,
    images: values.images.map((image) => image.url).filter(Boolean),
    specifications: Object.fromEntries(
      values.specifications.map(({ key, value }) => {
        // The form only edits text. An untouched value keeps its type, so true stays true.
        const untouched = Object.hasOwn(before, key) && asText(before[key]) === value;
        return [key, untouched ? before[key] : value];
      }),
    ),
  };
}

/** Only what the provider changed, so saving never overwrites newer data with old. */
export function changedFields(gear: Gear, next: GearInput): Partial<GearInput> {
  const current: GearInput = {
    name: gear.name,
    description: gear.description,
    brand: gear.brand ?? "",
    categoryId: gear.categoryId,
    pricePerDay: Number(gear.pricePerDay),
    stock: gear.stock,
    isAvailable: gear.isAvailable,
    images: gear.images,
    specifications: gear.specifications ?? {},
  };
  return Object.fromEntries(
    Object.entries(next).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(current[key as keyof GearInput])),
  );
}
