"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { DebouncedField } from "@/components/gear/gear-filters";
import { GearImage } from "@/components/gear/gear-image";
import { SelectField } from "@/components/ui/field";
import { Cell, Row } from "@/components/ui/table";
import { useAdminGear, useListQuery } from "@/hooks/use-admin";
import { api } from "@/lib/api";
import { formatDay, money } from "@/lib/format";
import { keys } from "@/lib/query-keys";
import { PagedTable } from "./paged-table";

export function GearTable() {
  const { query, setFilter, setPage } = useListQuery({ search: "", category: "" });
  const gear = useAdminGear(query);
  const categories = useQuery({ queryKey: keys.categories, queryFn: api.categories.list, staleTime: 5 * 60_000 });
  return (
    <>
      <div className="mb-6 grid gap-4 sm:grid-cols-[1fr_14rem]">
        <DebouncedField
          label="Search"
          type="search"
          placeholder="Name or brand"
          value={query.search}
          onCommit={(search) => setFilter({ search })}
        />
        <SelectField label="Category" value={query.category} onChange={(event) => setFilter({ category: event.target.value })}>
          <option value="">All categories</option>
          {categories.data?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </SelectField>
      </div>
      <PagedTable
        query={gear}
        label="All gear"
        columns={["Gear", "Provider", "Price per day", "In stock", "Added", "Visibility"]}
        empty="No gear matches these filters."
        onPage={setPage}
      >
        {(item) => (
          <Row key={item.id}>
            <Cell>
              <div className="flex items-center gap-4">
                <div className="relative h-14 w-18 shrink-0 overflow-hidden rounded-md bg-sunken">
                  <GearImage src={item.images[0]} alt="" sizes="5rem" />
                </div>
                <div className="min-w-0">
                  <Link href={`/gear/${item.id}`} className="font-semibold break-words hover:underline">
                    {item.name}
                  </Link>
                  <p className="text-muted">{item.category?.name}</p>
                </div>
              </div>
            </Cell>
            <Cell label="Provider">
              <div className="min-w-0 text-right lg:text-left">
                <p className="break-words">{item.provider?.name}</p>
                <p className="break-all text-muted">{item.provider?.email}</p>
              </div>
            </Cell>
            <Cell label="Price per day" className="tabular-nums">
              {money(item.pricePerDay)}
            </Cell>
            <Cell label="In stock" className="tabular-nums">
              {item.availableStock} of {item.stock}
            </Cell>
            <Cell label="Added">{formatDay(item.createdAt)}</Cell>
            <Cell label="Visibility">{item.isAvailable ? "Listed" : "Hidden"}</Cell>
          </Row>
        )}
      </PagedTable>
    </>
  );
}
