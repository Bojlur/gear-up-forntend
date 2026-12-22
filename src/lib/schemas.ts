import { z } from "zod";

// These mirror the backend's rules, so most mistakes are caught before a request is sent.

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z
  .object({
    role: z.enum(["CUSTOMER", "PROVIDER"]),
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: z.email("Enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Enter your password again"),
    phone: z.string().trim(),
    address: z.string().trim(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const reviewSchema = z.object({
  // Radio inputs give strings, or null when nothing is chosen.
  rating: z.coerce.number().int().min(1, "Choose a rating from 1 to 5 stars").max(5),
  comment: z.string().trim().max(1000, "Keep it under 1000 characters"),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(255, "Name is too long"),
  description: z.string().trim(),
});

export const gearSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(255, "Name is too long"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  brand: z.string().trim().max(255, "Brand is too long"),
  categoryId: z.string().min(1, "Choose a category"),
  pricePerDay: z.coerce
    .number("Enter a price")
    .positive("Enter a price above 0")
    .max(100_000, "Enter a price up to 100,000")
    .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, "Use at most 2 decimals"),
  stock: z.coerce
    .number("Enter how many you have")
    .int("Enter a whole number")
    .positive("Enter at least 1")
    .max(10_000, "Enter up to 10,000"),
  isAvailable: z.boolean(),
  // Objects, because React Hook Form's field arrays can't hold plain strings.
  // Empty rows are fine; toGearInput drops them.
  images: z.array(
    z.object({
      url: z
        .string()
        .trim()
        .refine((url) => url === "" || (/^https?:\/\//.test(url) && URL.canParse(url)), "Enter a full link, starting with https://"),
    }),
  ),
  specifications: z
    .array(z.object({ key: z.string().trim().min(1, "Enter a name"), value: z.string().trim().min(1, "Enter a value") }))
    .superRefine((rows, ctx) => {
      rows.forEach((row, index) => {
        if (row.key && rows.findIndex((other) => other.key === row.key) < index) {
          ctx.addIssue({ code: "custom", path: [index, "key"], message: "This name is already used" });
        }
      });
    }),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type GearFormInput = z.input<typeof gearSchema>;
export type GearFormValues = z.output<typeof gearSchema>;
export type CategoryValues = z.infer<typeof categorySchema>;
