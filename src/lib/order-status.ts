import type { PaymentStatus, RentalStatus, UserStatus } from "./types";

const tone = {
  amber: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-300",
  blue: "bg-blue-100 text-blue-900 dark:bg-blue-400/15 dark:text-blue-300",
  purple: "bg-purple-100 text-purple-900 dark:bg-purple-400/15 dark:text-purple-300",
  green: "bg-green-100 text-green-900 dark:bg-green-400/15 dark:text-green-300",
  gray: "bg-zinc-200 text-zinc-800 dark:bg-zinc-400/20 dark:text-zinc-300",
  red: "bg-red-100 text-red-900 dark:bg-red-400/15 dark:text-red-300",
};

export const RENTAL_STATUS: Record<RentalStatus, { label: string; className: string; customerNote: string }> = {
  PLACED: { label: "Placed", className: tone.amber, customerNote: "Waiting for the provider to confirm your dates." },
  CONFIRMED: { label: "Confirmed", className: tone.blue, customerNote: "The provider confirmed. Pay now to secure your gear." },
  PAID: { label: "Paid", className: tone.purple, customerNote: "Payment received. Your gear is ready to collect on the start date." },
  PICKED_UP: { label: "Picked up", className: tone.green, customerNote: "You have the gear. The provider marks it returned when you hand it back." },
  RETURNED: { label: "Returned", className: tone.gray, customerNote: "Rental complete. Tell others how the gear held up." },
  CANCELLED: { label: "Cancelled", className: tone.red, customerNote: "This order was cancelled. You weren't charged." },
};

export const RENTAL_STATUSES = Object.keys(RENTAL_STATUS) as RentalStatus[];

/** The path an order takes when nothing goes wrong. */
export const RENTAL_FLOW: RentalStatus[] = ["PLACED", "CONFIRMED", "PAID", "PICKED_UP", "RETURNED"];

/** Orders in these states hold stock and occupy the calendar. */
export const ACTIVE_STATUSES: RentalStatus[] = ["PLACED", "CONFIRMED", "PAID", "PICKED_UP"];

export const PROVIDER_ACTION: Partial<Record<RentalStatus, { next: RentalStatus; label: string }>> = {
  PLACED: { next: "CONFIRMED", label: "Confirm" },
  PAID: { next: "PICKED_UP", label: "Mark picked up" },
  PICKED_UP: { next: "RETURNED", label: "Mark returned" },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: tone.amber },
  COMPLETED: { label: "Completed", className: tone.green },
  FAILED: { label: "Failed", className: tone.red },
};

export const USER_STATUS: Record<UserStatus, { label: string; className: string }> = {
  ACTIVE: { label: "Active", className: tone.green },
  SUSPENDED: { label: "Suspended", className: tone.red },
};
