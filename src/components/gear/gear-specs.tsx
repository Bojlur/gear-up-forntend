/** "maxLoad" -> "Max Load", "max_load" -> "Max load" */
function label(key: string) {
  const words = key
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Specifications are free-form JSON, so any value type can turn up. */
function display(value: unknown): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.map(display).join(", ");
  if (value && typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export function GearSpecs({ specs }: { specs: Record<string, unknown> | null }) {
  const rows = Object.entries(specs ?? {}).filter(([, value]) => value !== null && value !== "");
  if (rows.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 text-xl">Specifications</h2>
      <dl className="divide-y divide-line border-y border-line">
        {rows.map(([key, value]) => (
          <div key={key} className="grid grid-cols-2 gap-4 py-3 text-sm">
            <dt className="text-muted">{label(key)}</dt>
            <dd className="font-medium break-words">{display(value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
