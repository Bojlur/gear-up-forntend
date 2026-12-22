"use client";

import { useState } from "react";
import { DebouncedField } from "@/components/gear/gear-filters";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { SelectField } from "@/components/ui/field";
import { Cell, Row } from "@/components/ui/table";
import { useAdminUsers, useListQuery, useSetUserStatus } from "@/hooks/use-admin";
import { useSession } from "@/hooks/use-session";
import { formatDay } from "@/lib/format";
import { USER_STATUS } from "@/lib/order-status";
import type { Role, User } from "@/lib/types";
import { PagedTable } from "./paged-table";

const ROLE_LABEL: Record<Role, string> = { CUSTOMER: "Customer", PROVIDER: "Provider", ADMIN: "Admin" };

export function UsersTable() {
  const { query, setFilter, setPage } = useListQuery({ search: "", role: "", status: "" });
  const users = useAdminUsers(query);
  return (
    <section>
      <h2 className="mb-5 text-2xl">Users</h2>
      <div className="mb-6 grid gap-4 sm:grid-cols-[1fr_11rem_11rem]">
        <DebouncedField
          label="Search"
          type="search"
          placeholder="Name or email"
          value={query.search}
          onCommit={(search) => setFilter({ search })}
        />
        <SelectField label="Role" value={query.role} onChange={(event) => setFilter({ role: event.target.value })}>
          <option value="">All roles</option>
          {Object.entries(ROLE_LABEL).map(([role, label]) => (
            <option key={role} value={role}>
              {label}
            </option>
          ))}
        </SelectField>
        <SelectField label="Status" value={query.status} onChange={(event) => setFilter({ status: event.target.value })}>
          <option value="">Any status</option>
          {Object.entries(USER_STATUS).map(([status, { label }]) => (
            <option key={status} value={status}>
              {label}
            </option>
          ))}
        </SelectField>
      </div>
      <PagedTable
        query={users}
        label="Users"
        columns={["User", "Role", "Joined", "Status", "Actions"]}
        empty="No users match these filters."
        onPage={setPage}
      >
        {(user) => <UserRow key={user.id} user={user} />}
      </PagedTable>
    </section>
  );
}

function UserRow({ user }: { user: User }) {
  const { data: me } = useSession();
  const [confirming, setConfirming] = useState(false);
  const setStatus = useSetUserStatus();
  const suspended = user.status === "SUSPENDED";

  return (
    <Row>
      <Cell>
        <p className="font-semibold break-words">{user.name}</p>
        <p className="break-all text-muted">{user.email}</p>
      </Cell>
      <Cell label="Role">{ROLE_LABEL[user.role]}</Cell>
      <Cell label="Joined">{formatDay(user.createdAt)}</Cell>
      <Cell label="Status">
        <StatusBadge status={USER_STATUS[user.status]} />
      </Cell>
      <Cell>
        {me?.id === user.id ? (
          <span className="text-muted">This is you</span>
        ) : (
          <Button
            size="sm"
            variant={suspended ? "outline" : "danger"}
            className="w-full lg:w-auto"
            loading={setStatus.isPending}
            aria-label={`${suspended ? "Activate" : "Suspend"} ${user.name}`}
            onClick={() => (suspended ? setStatus.mutate({ id: user.id, status: "ACTIVE" }) : setConfirming(true))}
          >
            {suspended ? "Activate" : "Suspend"}
          </Button>
        )}
        <ConfirmDialog
          open={confirming}
          onClose={() => setConfirming(false)}
          onConfirm={() =>
            setStatus.mutate({ id: user.id, status: "SUSPENDED" }, { onSettled: () => setConfirming(false) })
          }
          pending={setStatus.isPending}
          title={`Suspend ${user.name}?`}
          confirmLabel="Suspend user"
        >
          They are locked out straight away and can&apos;t log in until you activate them again. Their gear and orders stay
          as they are.
        </ConfirmDialog>
      </Cell>
    </Row>
  );
}
