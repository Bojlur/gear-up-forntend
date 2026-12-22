# GearUp Frontend

A rental shop for sports and outdoor gear. Customers book and pay for gear by the day, providers manage their inventory and orders, and admins look after the platform.

- **Live site:** https://gear-up-forntend.vercel.app
- **Backend API:** https://gear-up-theta.vercel.app ([source](https://github.com/Bojlur/gear-up))
- **Which component calls which endpoint:** [API_INTEGRATION.md](./API_INTEGRATION.md)

## Features

| Role | What they can do |
| --- | --- |
| Everyone | Browse gear, search, filter by category, brand, price and stock, read reviews |
| Customer | Pick dates, book several items in one order, pay with Stripe, cancel, review returned gear |
| Provider | Add, edit, hide and delete gear, move orders from confirmed to picked up to returned |
| Admin | See platform totals, search, suspend and activate users, view all gear and orders, manage categories |

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- TanStack Query for server data, with optimistic updates in the provider dashboard
- Zustand for the rental bag, saved in the browser
- React Hook Form and Zod for forms
- Stripe Checkout for payments

## Run it locally

You need Node.js 24 and pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000.

| Variable | Needed | Purpose |
| --- | --- | --- |
| `BACKEND_URL` | Yes | Address of the backend API. Only the server reads it |
| `NEXT_PUBLIC_SITE_URL` | No | Address of this site, used in page metadata |
| `PROVIDER_*`, `ADMIN_*` | No | Accounts used by the demo data script |

To fill the backend with demo gear:

```bash
node --env-file=.env.local scripts/seed-demo.mjs
```

## Payments

1. The provider confirms the order.
2. The customer presses **Pay with Stripe** and enters their card on Stripe's own page.
3. Stripe sends them back to `/payment/success` or `/payment/cancel`.
4. The success page asks the backend to verify the payment with Stripe. Only then is the order marked as paid.

The backend's `APP_URL` must be the address of this frontend, because it builds Stripe's return links from it. To test a payment locally, run the backend locally too, with `APP_URL` set to this site's local address.

Test card: `4242 4242 4242 4242`, any future expiry date and any CVC.

## How login works

The JWTs are kept in httpOnly cookies, so JavaScript in the browser can't read them. The browser calls `/api/backend/*` on this site, and the server adds the token and forwards the request to the backend. If the token has expired, it is refreshed once and the request is repeated.

`src/proxy.ts` protects the dashboards by role. Next.js 16 renamed `middleware.ts` to `proxy.ts`; it does the same job.

## Folder structure

```text
src/
  app/          Pages, and the API routes that talk to the backend
  components/   UI, grouped by feature
  hooks/        Shared data hooks
  lib/          API client, types, validation and formatting
  store/        Rental bag
  proxy.ts      Login and role checks
```

## Deploy

1. Import the repository in Vercel and set `BACKEND_URL`.
2. In the backend project, set `APP_URL` to the new frontend address, without a slash at the end, and redeploy it.
