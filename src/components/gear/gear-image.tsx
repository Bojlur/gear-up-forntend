"use client";

import { Tent } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { canOptimize } from "@/lib/image-hosts";
import { cn } from "@/lib/utils";

/** Fills its (relative) parent. Shows an icon when a provider's image is missing or broken. */
export function GearImage({
  src,
  alt,
  sizes,
  eager,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || !/^https?:\/\//.test(src) || !URL.canParse(src) || failedSrc === src) {
    return (
      <div role="img" aria-label={alt} className="absolute inset-0 grid place-items-center bg-sunken">
        <Tent aria-hidden className="size-1/4 max-w-16 text-control" strokeWidth={1.25} />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      unoptimized={!canOptimize(src)}
      onError={() => setFailedSrc(src)}
      className={cn("object-cover", className)}
    />
  );
}
