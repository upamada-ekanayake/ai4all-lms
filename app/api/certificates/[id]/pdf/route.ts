import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { buildCertificatePdf } from "@/lib/certificate-pdf";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to download a certificate." }, { status: 401 });

  const { id } = await params;
  const certificate = getDb().certificates.find((c) => c.id === id);
  if (!certificate) return NextResponse.json({ error: "Certificate not found." }, { status: 404 });

  const allowed = certificate.userId === user.id || user.role === "admin" || user.role === "instructor";
  if (!allowed) return NextResponse.json({ error: "You cannot download this certificate." }, { status: 403 });

  const host = request.headers.get("host") ?? "localhost:3000";
  const proto = request.headers.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const baseUrl = process.env.APP_BASE_URL || `${proto}://${host}`;
  const pdf = await buildCertificatePdf(certificate, `${baseUrl}/verify/${certificate.id}`);

  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Ai4All-${certificate.id}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
