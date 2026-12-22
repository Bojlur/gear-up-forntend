# API Integration

This file maps the frontend to the backend endpoints it uses.

**Backend:** `https://gear-up-theta.vercel.app`, set with `BACKEND_URL`.

## How a request travels

```text
Component -> TanStack Query -> src/lib/api.ts -> /api/backend/* (this site) -> Backend API
```

- `src/lib/api.ts` lists every call the browser makes.
- `src/app/api/backend/[...path]/route.ts` adds the JWT from an httpOnly cookie. On a 401 it refreshes the token once and tries again.
- Public pages load their first data on the server, through `src/lib/server-data.ts`.

## Login

| Page | Component | Endpoint |
| --- | --- | --- |
| `/auth/register` | `auth/register-form.tsx` | `POST /api/auth/register`, then `POST /api/auth/login` |
| `/auth/login` | `auth/login-form.tsx` | `POST /api/auth/login` |
| All pages | `hooks/use-session.ts` | `GET /api/auth/me`, `POST /api/auth/logout` |
| All protected pages | `proxy.ts` and the gateway | `POST /api/auth/refresh-token` |

## Public pages

| Page | Component | Endpoint |
| --- | --- | --- |
| `/` | `app/page.tsx` | `GET /api/gear`, `GET /api/categories` |
| `/gear` | `gear/gear-browser.tsx`, `gear/gear-filters.tsx` | `GET /api/gear`, `GET /api/categories` |
| `/gear/[id]` | `app/gear/[id]/page.tsx` | `GET /api/gear/:id` |
| `/gear/[id]` | `gear/gear-reviews.tsx` | `GET /api/reviews/gear/:gearItemId` |
| `/gear/[id]` | `gear/rent-panel.tsx` | `GET /api/rentals`, when a customer is logged in |

## Customer

| Page | Component | Endpoint |
| --- | --- | --- |
| `/checkout` | `checkout/checkout.tsx` | `GET /api/gear/:id`, `GET /api/rentals`, `POST /api/rentals` |
| `/dashboard/customer` | `dashboard/customer-dashboard.tsx` | `GET /api/rentals` |
| `/dashboard/customer` | `orders/payment-history.tsx` | `GET /api/payments` |
| `/dashboard/customer` and order page | `orders/cancel-order.tsx` | `PATCH /api/rentals/:id/cancel` |
| `/dashboard/customer/orders/[id]` | `orders/order-details.tsx` | `GET /api/rentals/:id` |
| `/dashboard/customer/orders/[id]` | `orders/review-form.tsx` | `POST /api/reviews` |
| `/dashboard/customer/orders/[id]/pay` | `payment/pay-order.tsx` | `GET /api/rentals/:id`, `POST /api/payments/create`, `POST /api/payments/confirm` |
| `/payment/success` | `payment/payment-success.tsx` | `POST /api/payments/confirm` |

## Provider

| Page | Component | Endpoint |
| --- | --- | --- |
| `/dashboard/provider` | `provider/inventory.tsx` | `GET /api/provider/gear`, `GET /api/provider/orders`, `PUT /api/provider/gear/:id` |
| `/dashboard/provider` | `provider/delete-gear.tsx` | `DELETE /api/provider/gear/:id` |
| `/dashboard/provider/gear/new` | `provider/gear-form.tsx` | `GET /api/categories`, `POST /api/provider/gear` |
| `/dashboard/provider/gear/[id]/edit` | `provider/gear-form.tsx` | `GET /api/provider/gear`, `GET /api/categories`, `PUT /api/provider/gear/:id` |
| `/dashboard/provider/orders` | `provider/provider-orders.tsx` | `GET /api/provider/orders`, `PATCH /api/provider/orders/:id` |

## Admin

| Page | Component | Endpoint |
| --- | --- | --- |
| `/dashboard/admin` | `admin/overview.tsx` | `GET /api/admin/users`, `GET /api/admin/gear`, `GET /api/admin/rentals`, `GET /api/gear` |
| `/dashboard/admin` | `admin/users-table.tsx` | `GET /api/admin/users`, `PATCH /api/admin/users/:id` |
| `/dashboard/admin/gear` | `admin/gear-table.tsx` | `GET /api/admin/gear`, `GET /api/categories` |
| `/dashboard/admin/orders` | `admin/orders-table.tsx` | `GET /api/admin/rentals` |
| `/dashboard/admin/categories` | `admin/categories.tsx` | `GET /api/categories`, `POST /api/admin/categories`, `PATCH /api/admin/categories/:id`, `DELETE /api/admin/categories/:id` |

## Errors

Every failed request becomes one `ApiError` (`src/lib/api-error.ts`).

| Where it happens | What the user sees |
| --- | --- |
| A form | The message under the field, or above the form (`lib/form-errors.ts`) |
| A button or other action | A toast, from the global handler in `components/providers.tsx` |
| Loading a list or page | A message with a **Try again** button (`ErrorState`) |
| An expired session | The login page, then back to where they were |
| A 5xx error | A plain message. The raw server text is never shown |

## Backend endpoints not used

| Endpoint | Why |
| --- | --- |
| `PATCH /api/users/me` | There is no profile page |
| `GET /api/categories/:id`, `GET /api/payments/:id` | The lists already include this data |
| `POST /api/payments/webhook` | Stripe calls this one directly |
