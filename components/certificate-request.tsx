"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Award, Loader2 } from "lucide-react";
import { Button } from "./ui";
import { useToast } from "./toast";
import type { Language } from "@/lib/types";

export function CertificateRequestButton({
  language,
  size = "md",
  full = false,
  label = "Request certificate",
}: {
  language: Language;
  size?: "sm" | "md" | "lg";
  full?: boolean;
  label?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function request() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/certificates/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "The request could not be created.");
      toast(data.error ?? "The request could not be created.", "error");
      return;
    }
    toast("Certificate request sent to the administrator");
    router.refresh();
  }

  return (
    <div className={full ? "w-full" : ""}>
      <Button onClick={request} disabled={loading} size={size} variant="teal" className={full ? "w-full" : ""}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Award className="h-4 w-4" />}
        {loading ? "Sending request…" : label}
      </Button>
      {error && <p className="mt-1.5 text-[10.5px] text-red-600">{error}</p>}
    </div>
  );
}
