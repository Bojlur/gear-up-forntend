"use client";

/** Last resort: replaces the whole document when the root layout itself fails. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "4rem 1.5rem", maxWidth: "36rem", margin: "0 auto" }}>
        <title>Something went wrong | GearUp</title>
        <h1>GearUp couldn&apos;t load</h1>
        <p>It&apos;s a problem on our side. Please try again.</p>
        <button type="button" onClick={() => retry()} style={{ padding: "0.75rem 1.25rem", font: "inherit" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
