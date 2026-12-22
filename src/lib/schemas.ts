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

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
