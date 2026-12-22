"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { TextField } from "./field";

export function PasswordField({ label, ...props }: ComponentProps<typeof TextField>) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <TextField label={label} {...props} type={visible ? "text" : "password"} className="pr-12" />
      <button
        type="button"
        aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
        onClick={() => setVisible((value) => !value)}
        // 1.625rem is the label's height plus its gap; the input is 2.75rem tall.
        className="absolute top-[1.625rem] right-0 grid size-11 place-items-center rounded-md text-muted hover:text-ink"
      >
        <Icon aria-hidden className="size-4" />
      </button>
    </div>
  );
}
