import type { Metadata } from "next";
import { Suspense } from "react";
import { EditGear } from "@/components/provider/gear-form";
import { TableSkeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Edit gear" };

type Props = PageProps<"/dashboard/provider/gear/[id]/edit">;

export default function EditGearPage({ params }: Props) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl sm:text-4xl">Edit gear</h1>
      <Suspense fallback={<TableSkeleton />}>
        <Edit params={params} />
      </Suspense>
    </div>
  );
}

async function Edit({ params }: Pick<Props, "params">) {
  const { id } = await params;
  return <EditGear id={id} />;
}
