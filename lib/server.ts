import { redirect } from "next/navigation";
import { getSessionUser } from "./auth";
import type { Role, User } from "./types";

export { formatDate, timeAgo } from "./format";

export async function requireUser(roles?: Role[]): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) {
    redirect(user.role === "admin" ? "/admin" : user.role === "instructor" ? "/instructor" : "/dashboard");
  }
  return user;
}
