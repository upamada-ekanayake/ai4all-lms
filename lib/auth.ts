import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, updateDb } from "./db";
import type { Role, User } from "./types";

const COOKIE = "ai4all_session";
const SECRET = process.env.AI4ALL_SESSION_SECRET || "ai4all-prototype-session-secret";

function sign(value: string) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex").slice(0, 32);
}

export function createToken(userId: string) {
  return `${userId}.${sign(userId)}`;
}

export function readToken(token?: string | null): string | null {
  if (!token) return null;
  const idx = token.lastIndexOf(".");
  if (idx < 1) return null;
  const id = token.slice(0, idx);
  const mac = token.slice(idx + 1);
  return sign(id) === mac ? id : null;
}

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const id = readToken(store.get(COOKIE)?.value);
  if (!id) return null;
  return getDb().users.find((u) => u.id === id) ?? null;
}

export async function setSession(userId: string) {
  const store = await cookies();
  store.set(COOKIE, createToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export function verifyCredentials(email: string, password: string): User | null {
  const user = getDb().users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
  );
  return user ?? null;
}

export const roleHome = (role: Role) =>
  role === "admin" ? "/admin" : role === "instructor" ? "/instructor" : "/dashboard";

export function recordLogin(userId: string) {
  updateDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return;
    db.activity.unshift({
      id: crypto.randomUUID(),
      userId,
      actorName: user.name,
      kind: "login",
      text: `${user.name} signed in to the platform`,
      at: new Date().toISOString(),
    });
    db.activity = db.activity.slice(0, 60);
  });
}
