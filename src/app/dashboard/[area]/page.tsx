// Temporary landing page after login. Steps 4, 6 and 7 add the real
// /dashboard/customer, /provider and /admin pages, and this file goes away.
export default function DashboardPlaceholder() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl">You&apos;re logged in</h1>
      <p className="mt-3 text-muted">Your dashboard is being built.</p>
    </section>
  );
}
