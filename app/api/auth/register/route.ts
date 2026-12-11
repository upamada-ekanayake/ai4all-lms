import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, updateDb } from "@/lib/db";
import { setSession } from "@/lib/auth";
import type { Language } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    email?: string;
    password?: string;
    language?: string;
  };
  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const language = (["en", "si", "ta"].includes(body.language ?? "") ? body.language : "en") as Language;

  if (!name || !email || password.length < 6) {
    return NextResponse.json({ error: "Name, email and a password of at least 6 characters are required." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (getDb().users.some((u) => u.email.toLowerCase() === email)) {
    return NextResponse.json({ error: "An account with this email already exists in the demo data." }, { status: 409 });
  }

  const id = `u-${crypto.randomUUID().slice(0, 8)}`;
  updateDb((db) => {
    db.users.push({
      id,
      name,
      email,
      password,
      role: "student",
      language,
      status: "active",
      joinedAt: new Date().toISOString(),
      batchId: "b2",
    });
    db.notifications.push({
      id: crypto.randomUUID(),
      userId: id,
      title: "Welcome to Ai4All",
      body: "Your learning space is ready. Open AI Fundamentals to start your first lesson.",
      kind: "welcome",
      read: false,
      createdAt: new Date().toISOString(),
      href: "/learn/ai-fundamentals",
    });
    db.activity.unshift({
      id: crypto.randomUUID(),
      userId: id,
      actorName: name,
      kind: "login",
      text: `${name} created a demonstration account`,
      at: new Date().toISOString(),
    });
  });

  await setSession(id);
  return NextResponse.json({ ok: true });
}
