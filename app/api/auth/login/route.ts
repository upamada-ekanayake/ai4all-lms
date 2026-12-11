import { NextResponse } from "next/server";
import { recordLogin, setSession, verifyCredentials } from "@/lib/auth";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const email = (body.email ?? "").trim();
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  }

  const user = verifyCredentials(email, password);
  if (!user) {
    return NextResponse.json(
      { error: "Those details do not match a demonstration account. Try one of the demo accounts below." },
      { status: 401 },
    );
  }

  await setSession(user.id);
  recordLogin(user.id);
  return NextResponse.json({ ok: true, role: user.role, name: user.name });
}
