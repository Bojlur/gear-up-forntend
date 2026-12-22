"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

/** proxy.ts adds ?denied=1 when it turns someone away from another role's page. */
export function DeniedNotice() {
  const denied = useSearchParams().get("denied") === "1";
  useEffect(() => {
    if (!denied) return;
    toast.error("That page is for a different type of account.", { id: "denied" });
    window.history.replaceState(null, "", window.location.pathname);
  }, [denied]);
  return null;
}
