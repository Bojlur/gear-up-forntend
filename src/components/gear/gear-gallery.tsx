"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { GearImage } from "./gear-image";

export function GearGallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden rounded-lg border border-line bg-sunken">
        <GearImage src={images[selected]} alt={name} eager sizes="(min-width: 1024px) 50rem, 95vw" />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-3">
          {images.map((src, index) => (
            <li key={src + index}>
              <button
                type="button"
                aria-label={`Show photo ${index + 1} of ${images.length}`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className={cn(
                  "relative block h-16 w-20 overflow-hidden rounded-md border-2",
                  index === selected ? "border-pine" : "border-line hover:border-control",
                )}
              >
                <GearImage src={src} alt="" sizes="5rem" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
