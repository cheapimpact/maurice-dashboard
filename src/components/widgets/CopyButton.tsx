"use client";

import { useState } from "react";
import { IconButton } from "@/components/ui";

type CopyButtonProps = { text: string; label?: string; className?: string; disabled?: boolean };

export function CopyButton({ text, label = "Copy", className, disabled }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <IconButton
      icon={copied ? "check" : "content_copy"}
      label={copied ? "Copied" : label}
      className={className}
      disabled={disabled}
      onClick={copy}
    />
  );
}
