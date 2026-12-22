import { NETWORK_MESSAGE, ApiError, toApiError } from "./api-error";
import type {
  AdminRentalOrder,
  ApiEnvelope,
  Category,
  Gear,
  GearReviews,
  Paginated,
  Payment,
  RentalOrder,
  RentalStatus,
  Review,
  Role,
  User,
  UserStatus,
} from "./types";

type Query = Record<string, string | number | boolean | undefined | null>;

export function toQuery(query: Query = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

async function request<T>(url: string, method = "GET", body?: unknown): Promise<ApiEnvelope<T>> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(NETWORK_MESSAGE, 0);
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw toApiError(response.status, payload);
  return payload as ApiEnvelope<T>;
}

const backend = <T>(path: string, method?: string, body?: unknown) =>
  request<T>(`/api/backend${path}`, method, body).then((envelope) => envelope.data);

const backendPage = <T>(path: string): Promise<Paginated<T>> =>
  request<T[]>(`/api/backend${path}`).then(({ data, meta }) => ({
    data,
    meta: meta ?? { page: 1, limit: data.length, total: data.length, totalPage: 1 },
  }));

export interface GearInput {
  name: string;
  description: string;
  brand?: string;
  images: string[];
  pricePerDay: number;
  stock: number;
  specifications: Record<string, unknown>;
  categoryId: string;
  isAvailable: boolean;
}

export interface GearFilters extends Query {
  category?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  search?: string;
  inStock?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: number;
  limit?: number;
}

export const api = {
  auth: {
    login: (body: { email: string; password: string }) =>
      request<User>("/api/auth/login", "POST", body).then((envelope) => envelope.data),
    register: (body: { name: string; email: string; password: string; role: Role; phone?: string; address?: string }) =>
      request<User>("/api/auth/register", "POST", body).then((envelope) => envelope.data),
    logout: () => request<null>("/api/auth/logout", "POST"),
    me: () => backend<User | null>("/auth/me"),
    updateProfile: (body: { name: string; phone: string; address: string }) => backend<User>("/users/me", "PATCH", body),
  },
  gear: {
    list: (filters: GearFilters) => backendPage<Gear>(`/gear${toQuery(filters)}`),
    byId: (id: string) => backend<Gear>(`/gear/${id}`),
    reviews: (id: string) => backend<GearReviews>(`/reviews/gear/${id}`),
  },
  categories: {
    list: () => backend<Category[]>("/categories"),
    create: (body: { name: string; description?: string }) => backend<Category>("/admin/categories", "POST", body),
    update: (id: string, body: { name: string; description?: string }) =>
      backend<Category>(`/admin/categories/${id}`, "PATCH", body),
    remove: (id: string) => backend<null>(`/admin/categories/${id}`, "DELETE"),
  },
  rentals: {
    mine: () => backend<RentalOrder[]>("/rentals"),
    byId: (id: string) => backend<RentalOrder>(`/rentals/${id}`),
    create: (body: { startDate: string; endDate: string; items: { gearItemId: string; quantity: number }[] }) =>
      backend<RentalOrder>("/rentals", "POST", body),
    cancel: (id: string) => backend<RentalOrder>(`/rentals/${id}/cancel`, "PATCH"),
  },
  payments: {
    mine: () => backend<Payment[]>("/payments"),
    create: (rentalOrderId: string) =>
      backend<{ paymentUrl: string; sessionId: string }>("/payments/create", "POST", { rentalOrderId, method: "STRIPE" }),
    confirm: (sessionId: string) =>
      backend<Payment & { rentalOrder: RentalOrder }>("/payments/confirm", "POST", { sessionId }),
  },
  reviews: {
    create: (body: { gearItemId: string; rentalOrderId: string; rating: number; comment?: string }) =>
      backend<Review>("/reviews", "POST", body),
  },
  provider: {
    gear: () => backend<Gear[]>("/provider/gear"),
    createGear: (body: GearInput) => backend<Gear>("/provider/gear", "POST", body),
    updateGear: (id: string, body: Partial<GearInput>) => backend<Gear>(`/provider/gear/${id}`, "PUT", body),
    deleteGear: (id: string) => backend<null>(`/provider/gear/${id}`, "DELETE"),
    orders: () => backend<RentalOrder[]>("/provider/orders"),
    setOrderStatus: (id: string, status: RentalStatus) =>
      backend<RentalOrder>(`/provider/orders/${id}`, "PATCH", { status }),
  },
  admin: {
    users: (query: { role?: string; status?: string; search?: string; page?: number; limit?: number }) =>
      backendPage<User>(`/admin/users${toQuery(query)}`),
    setUserStatus: (id: string, status: UserStatus) => backend<User>(`/admin/users/${id}`, "PATCH", { status }),
    gear: (query: { category?: string; search?: string; page?: number; limit?: number }) =>
      backendPage<Gear>(`/admin/gear${toQuery(query)}`),
    rentals: (query: { status?: string; page?: number; limit?: number }) =>
      backendPage<AdminRentalOrder>(`/admin/rentals${toQuery(query)}`),
  },
};
