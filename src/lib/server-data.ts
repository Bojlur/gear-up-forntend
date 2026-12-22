import "server-only";
import { cacheLife } from "next/cache";
import { cache } from "react";
import { toQuery, type GearFilters } from "./api";
import { ApiError, toApiError } from "./api-error";
import { callBackend, readJson } from "./auth/backend";
import type { ApiEnvelope, Category, Gear, Paginated } from "./types";

/** Public data, fetched directly on the server without the browser gateway. */
async function fetchPublic<T>(path: string) {
  const response = await callBackend(path);
  const body = await readJson(response);
  if (!response.ok) throw toApiError(response.status, body);
  return body as ApiEnvelope<T>;
}

export async function fetchGearPage(filters: GearFilters): Promise<Paginated<Gear>> {
  const { data, meta } = await fetchPublic<Gear[]>(`/gear${toQuery(filters)}`);
  return { data, meta: meta ?? { page: 1, limit: data.length, total: data.length, totalPage: 1 } };
}

export async function fetchCategories() {
  return (await fetchPublic<Category[]>("/categories")).data;
}

/**
 * One listing, or null if it doesn't exist. React's `cache` shares the result
 * between generateMetadata and the page, so each visit makes a single request.
 */
export const fetchGear = cache(async (id: string) => {
  try {
    return (await fetchPublic<Gear>(`/gear/${encodeURIComponent(id)}`)).data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});

/** Home page data. It is the same for every visitor, so it is cached for a minute. */
export async function getHomeData() {
  "use cache";
  cacheLife("minutes");
  const [categories, newest] = await Promise.all([fetchCategories(), fetchGearPage({ limit: 4, inStock: "true" })]);
  return { categories, newest: newest.data };
}
