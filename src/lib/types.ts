export type Role = "CUSTOMER" | "PROVIDER" | "ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED";
export type RentalStatus = "PLACED" | "CONFIRMED" | "PAID" | "PICKED_UP" | "RETURNED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED";

/** Prisma Decimals are serialised as strings by the API. */
export type Money = string | number;

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PageMeta;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: Role;
  status: UserStatus;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface Gear {
  id: string;
  name: string;
  description: string;
  brand: string | null;
  images: string[];
  pricePerDay: Money;
  stock: number;
  availableStock: number;
  specifications: Record<string, unknown> | null;
  isAvailable: boolean;
  providerId: string;
  categoryId: string;
  createdAt: string;
  category?: Category;
  provider?: { id: string; name: string; email?: string };
}

export interface Payment {
  id: string;
  transactionId: string;
  amount: Money;
  method: "STRIPE" | "SSLCOMMERZ";
  status: PaymentStatus;
  paidAt: string | null;
  rentalOrderId: string;
  createdAt: string;
  rentalOrder?: RentalOrder;
}

export interface OrderItem<G = Gear> {
  id: string;
  quantity: number;
  pricePerDay: Money;
  subtotal: Money;
  gearItemId: string;
  gearItem: G;
}

export interface RentalOrder<G = Gear> {
  id: string;
  startDate: string;
  endDate: string;
  status: RentalStatus;
  totalAmount: Money;
  customerId: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem<G>[];
  payments: Payment[];
}

export interface AdminRentalOrder extends RentalOrder<Pick<Gear, "id" | "name" | "providerId">> {
  customer: { id: string; name: string; email: string };
}

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  customerId: string;
  gearItemId: string;
  rentalOrderId: string;
  createdAt: string;
  customer: { id: string; name: string };
}

export interface GearReviews {
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
}
