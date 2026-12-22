import type { GearFilters } from "./api";
import { isDayString } from "./format";

export const PAGE_SIZE = 12;

export const SORTS = {
  newest: { label: "Newest first", sortBy: "createdAt", sortOrder: "desc" },
  "price-asc": { label: "Price: low to high", sortBy: "pricePerDay", sortOrder: "asc" },
  "price-desc": { label: "Price: high to low", sortBy: "pricePerDay", sortOrder: "desc" },
  name: { label: "Name: A to Z", sortBy: "name", sortOrder: "asc" },
} as const;

export type SortKey = keyof typeof SORTS;

/** The filters as they appear in the URL, e.g. /gear?search=tent&sort=price-asc */
export interface GearSearch {
  search: string;
  category: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  inStock: boolean;
  from?: string;
  to?: string;
  sort: SortKey;
  page: number;
}

const price = (value: string | null) => (value && /^\d+(\.\d{1,2})?$/.test(value) ? value : "");

/** Reads the URL and ignores anything malformed, since visitors can edit it. */
export function parseGearSearch(params: URLSearchParams): GearSearch {
  const sort = params.get("sort");
  const from = params.get("from");
  const to = params.get("to");
  const validRange = isDayString(from) && isDayString(to) && from < to;
  return {
    search: params.get("search")?.trim() ?? "",
    category: params.get("category") ?? "",
    brand: params.get("brand")?.trim() ?? "",
    minPrice: price(params.get("minPrice")),
    maxPrice: price(params.get("maxPrice")),
    inStock: params.get("inStock") === "true",
    from: validRange ? from : undefined,
    to: validRange ? to : undefined,
    sort: sort && Object.hasOwn(SORTS, sort) ? (sort as SortKey) : "newest",
    page: Math.max(1, Math.trunc(Number(params.get("page"))) || 1),
  };
}

export function toApiFilters(search: GearSearch): GearFilters {
  const { sortBy, sortOrder } = SORTS[search.sort];
  return {
    search: search.search,
    category: search.category,
    brand: search.brand,
    minPrice: search.minPrice,
    maxPrice: search.maxPrice,
    // The API has no per-date calendar: a rented unit leaves the stock count
    // until it comes back. So "free on these dates" means "in stock now".
    inStock: search.inStock || search.from ? "true" : "",
    sortBy,
    sortOrder,
    page: search.page,
    limit: PAGE_SIZE,
  };
}
