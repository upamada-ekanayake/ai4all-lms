"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button, Input } from "./ui";

export function VerifyLookup({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const id = value.trim().toUpperCase();
        if (id) router.push(`/verify/${encodeURIComponent(id)}`);
      }}
      className="flex w-full flex-col gap-2 sm:flex-row"
    >
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="e.g. AI4ALL-2026-0142"
        aria-label="Certificate identifier"
        className="font-mono text-[13px] uppercase"
      />
      <Button type="submit" className="shrink-0">
        <Search className="h-4 w-4" /> Verify
      </Button>
    </form>
  );
}
