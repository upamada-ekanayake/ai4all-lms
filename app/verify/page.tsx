import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Badge, Card, Logo } from "@/components/ui";
import { VerifyLookup } from "@/components/verify-lookup";

export const metadata = { title: "Verify a certificate — Ai4All" };

export default function VerifyIndexPage() {
  return (
    <div className="min-h-screen bg-[#fafbfd]">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[900px] items-center justify-between px-5">
          <Link href="/" aria-label="Ai4All home"><Logo /></Link>
          <Badge tone="warning">Public verification</Badge>
        </div>
      </header>
      <main className="mx-auto max-w-[620px] px-5 py-16">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-navy-50 text-navy-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Verify an Ai4All certificate</h1>
          <p className="mt-1.5 text-[13px] leading-6 text-ink-muted">
            Enter the certificate identifier printed on the PDF, or scan the QR code to open this page automatically.
          </p>
        </div>
        <Card className="p-5">
          <VerifyLookup />
          <p className="mt-3 text-[10.5px] leading-4 text-ink-faint">
            Try AI4ALL-2026-0142. This is a demonstration verifier that reads the local prototype record; it is not a
            production certificate registry.
          </p>
        </Card>
        <p className="mt-6 text-center text-[11px] text-ink-faint">
          <Link href="/" className="hover:text-navy-800">Return to the Ai4All website</Link>
        </p>
      </main>
    </div>
  );
}
