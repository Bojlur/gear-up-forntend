"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/auth/form-error";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { ErrorState, TableSkeleton } from "@/components/ui/feedback";
import { TextAreaField, TextField } from "@/components/ui/field";
import { Cell, Row, Table } from "@/components/ui/table";
import { api } from "@/lib/api";
import { applyServerError } from "@/lib/form-errors";
import { keys } from "@/lib/query-keys";
import { categorySchema, type CategoryValues } from "@/lib/schemas";
import type { Category } from "@/lib/types";

type OpenDialog = { type: "new" } | { type: "edit" | "delete"; category: Category } | null;

export function Categories() {
  const client = useQueryClient();
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const { data, error, isPending, isError, refetch } = useQuery({ queryKey: keys.categories, queryFn: api.categories.list });

  const remove = useMutation({
    mutationFn: (category: Category) => api.categories.remove(category.id),
    meta: { inlineError: true },
    onSuccess: (_result, category) => {
      setDialog(null);
      toast.success(`${category.name} deleted`);
      return client.invalidateQueries({ queryKey: keys.categories });
    },
  });
  const close = () => {
    setDialog(null);
    remove.reset();
  };

  return (
    <>
      <Button className="mb-6" onClick={() => setDialog({ type: "new" })}>
        <Plus aria-hidden className="size-4" /> Add category
      </Button>
      {isPending ? (
        <TableSkeleton />
      ) : isError ? (
        <ErrorState title="Categories didn't load" error={error} onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <p className="text-muted">No categories yet. Providers need at least one before they can list gear.</p>
      ) : (
        <Table label="Categories" columns={["Name", "Description", "Actions"]}>
          {data.map((category) => (
            <Row key={category.id}>
              <Cell className="font-semibold break-words">{category.name}</Cell>
              <Cell className="break-words text-muted">{category.description || "No description"}</Cell>
              <Cell>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`Edit ${category.name}`}
                    onClick={() => setDialog({ type: "edit", category })}
                  >
                    <Pencil aria-hidden className="size-4" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${category.name}`}
                    onClick={() => setDialog({ type: "delete", category })}
                  >
                    <Trash2 aria-hidden className="size-4 text-danger" />
                  </Button>
                </div>
              </Cell>
            </Row>
          ))}
        </Table>
      )}

      <Dialog
        open={dialog?.type === "new" || dialog?.type === "edit"}
        onClose={close}
        title={dialog?.type === "edit" ? "Edit category" : "Add category"}
      >
        <CategoryForm category={dialog?.type === "edit" ? dialog.category : undefined} onDone={close} />
      </Dialog>
      <ConfirmDialog
        open={dialog?.type === "delete"}
        onClose={close}
        onConfirm={() => dialog?.type === "delete" && remove.mutate(dialog.category)}
        pending={remove.isPending}
        error={remove.error}
        title={dialog?.type === "delete" ? `Delete ${dialog.category.name}?` : "Delete category?"}
        confirmLabel="Delete category"
      >
        Only a category with no gear in it can be deleted.
      </ConfirmDialog>
    </>
  );
}

const SAVE_CATEGORY = ["save-category"];

function CategoryForm({ category, onDone }: { category?: Category; onDone: () => void }) {
  const client = useQueryClient();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: category?.name ?? "", description: category?.description ?? "" },
  });
  const save = useMutation({
    mutationKey: SAVE_CATEGORY,
    mutationFn: (values: CategoryValues) =>
      category ? api.categories.update(category.id, values) : api.categories.create(values),
    meta: { inlineError: true },
    onSuccess: async (saved) => {
      await client.invalidateQueries({ queryKey: keys.categories });
      toast.success(`${saved.name} saved`);
      onDone();
    },
    onError: (error) => applyServerError(error, setError, ["name", "description"]),
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        if (client.isMutating({ mutationKey: SAVE_CATEGORY }) === 0) save.mutate(values);
      })}
      className="flex flex-col gap-5"
    >
      <FormError message={errors.root?.message} />
      <TextField label="Name" error={errors.name?.message} {...register("name")} />
      <TextAreaField label="Description (optional)" error={errors.description?.message} {...register("description")} />
      <Button type="submit" loading={save.isPending}>
        Save category
      </Button>
    </form>
  );
}
