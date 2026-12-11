"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "./ui";
import { useToast } from "./toast";

export function DemoReset() {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  async function reset() {
    if (!window.confirm("Reset all demonstration data? Requests, certificates and progress return to the seeded state.")) return;
    setLoading(true);
    const res = await fetch("/api/demo/reset", { method: "POST" });
    setLoading(false);
    if (res.ok) {
      toast("Demonstration data restored");
      router.refresh();
    } else {
      toast("Reset failed", "error");
    }
  }

  return (
    <Button onClick={reset} variant="danger" size="md" disabled={loading}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
      Reset demonstration data
    </Button>
  );
}

export function AiStatusCheck() {
  const [state, setState] = useState<{ loading: boolean; mode?: string; error?: string }>({ loading: false });

  async function check() {
    setState({ loading: true });
    try {
      const res = await fetch("/api/ai");
      const data = await res.json();
      setState({ loading: false, mode: data.mode });
    } catch {
      setState({ loading: false, error: "The status endpoint did not answer." });
    }
  }

  return (
    <div>
      <Button onClick={check} variant="secondary" size="sm" disabled={state.loading}>
        {state.loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
        Check assistant status
      </Button>
      {state.mode && (
        <p className="mt-2 text-[11px] text-ink-muted">
          Active mode: <span className="font-semibold text-navy-800">{state.mode === "live" ? "Live Gemini" : "Demonstration answers"}</span>
        </p>
      )}
      {state.error && <p className="mt-2 text-[11px] text-red-600">{state.error}</p>}
    </div>
  );
}
