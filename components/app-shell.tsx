"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  ChevronDown,
  ClipboardCheck,
  Compass,
  FlaskConical,
  LayoutDashboard,
  Layers,
  LifeBuoy,
  LogOut,
  Menu,
  RotateCcw,
  Settings,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { Avatar, Badge, Button, Logo } from "./ui";
import { cn } from "@/lib/cn";
import type { Notification, Role } from "@/lib/types";
import { useToast } from "./toast";

type NavItem = { href: string; label: string; icon: React.ReactNode };

const studentNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-[18px] w-[18px]" /> },
  { href: "/my-courses", label: "My Courses", icon: <BookOpen className="h-[18px] w-[18px]" /> },
  { href: "/catalog", label: "Browse Courses", icon: <Compass className="h-[18px] w-[18px]" /> },
  { href: "/assistant", label: "AI Assistant", icon: <Sparkles className="h-[18px] w-[18px]" /> },
  { href: "/certificates", label: "My Certificates", icon: <Award className="h-[18px] w-[18px]" /> },
  { href: "/profile", label: "Profile", icon: <User className="h-[18px] w-[18px]" /> },
  { href: "/help", label: "Help & Support", icon: <LifeBuoy className="h-[18px] w-[18px]" /> },
];

const adminNav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: <LayoutDashboard className="h-[18px] w-[18px]" /> },
  { href: "/admin/students", label: "Students", icon: <Users className="h-[18px] w-[18px]" /> },
  { href: "/admin/courses", label: "Courses", icon: <BookOpen className="h-[18px] w-[18px]" /> },
  { href: "/admin/batches", label: "Batches", icon: <Layers className="h-[18px] w-[18px]" /> },
  { href: "/admin/assessments", label: "Assessments", icon: <ClipboardCheck className="h-[18px] w-[18px]" /> },
  { href: "/admin/certificates", label: "Certificates", icon: <Award className="h-[18px] w-[18px]" /> },
  { href: "/admin/analytics", label: "Analytics", icon: <BarChart3 className="h-[18px] w-[18px]" /> },
  { href: "/admin/ai-settings", label: "AI Assistant Settings", icon: <Bot className="h-[18px] w-[18px]" /> },
  { href: "/admin/settings", label: "System Settings", icon: <Settings className="h-[18px] w-[18px]" /> },
];

const instructorNav: NavItem[] = [
  { href: "/instructor", label: "Dashboard", icon: <LayoutDashboard className="h-[18px] w-[18px]" /> },
  { href: "/instructor/courses", label: "My Courses", icon: <BookOpen className="h-[18px] w-[18px]" /> },
  { href: "/instructor/students", label: "Students", icon: <Users className="h-[18px] w-[18px]" /> },
  { href: "/instructor/assessments", label: "Assessments", icon: <ClipboardCheck className="h-[18px] w-[18px]" /> },
];

const TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/my-courses": "My Courses",
  "/catalog": "Browse Courses",
  "/assistant": "AI Learning Assistant",
  "/certificates": "My Certificates",
  "/profile": "Profile",
  "/help": "Help & Support",
  "/admin": "Administrator Overview",
  "/admin/students": "Students",
  "/admin/courses": "Courses",
  "/admin/batches": "Batches",
  "/admin/assessments": "Assessments",
  "/admin/certificates": "Certificate Management",
  "/admin/analytics": "Analytics",
  "/admin/ai-settings": "AI Assistant Settings",
  "/admin/settings": "System Settings",
  "/instructor": "Instructor Dashboard",
  "/instructor/courses": "My Courses",
  "/instructor/students": "Students",
  "/instructor/assessments": "Assessments",
};

export function AppShell({
  user,
  notifications,
  children,
}: {
  user: { id: string; name: string; email: string; role: Role; title?: string };
  notifications: Notification[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [bell, setBell] = useState(false);
  const [switcher, setSwitcher] = useState(false);
  const [unread, setUnread] = useState(notifications.filter((n) => !n.read).length);
  const [items, setItems] = useState(notifications);

  const nav = user.role === "admin" ? adminNav : user.role === "instructor" ? instructorNav : studentNav;
  const title = TITLES[pathname] ?? (pathname.startsWith("/admin") ? "Administrator" : "Ai4All");

  useEffect(() => {
    setOpen(false);
    setMenu(false);
    setBell(false);
    setSwitcher(false);
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function switchDemo(userId: string) {
    const res = await fetch("/api/auth/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    const data = await res.json();
    if (res.ok) {
      router.push(data.role === "admin" ? "/admin" : data.role === "instructor" ? "/instructor" : "/dashboard");
      router.refresh();
    } else {
      toast(data.error ?? "Could not switch account", "error");
    }
  }

  async function resetDemo() {
    if (!window.confirm("Reset all demonstration data? This restores the seeded students, courses and certificates.")) return;
    const res = await fetch("/api/demo/reset", { method: "POST" });
    if (res.ok) {
      toast("Demonstration data restored to the seeded state");
      router.refresh();
    } else {
      toast("Reset failed", "error");
    }
  }

  async function markAllRead() {
    await fetch("/api/notifications", { method: "POST" });
    setUnread(0);
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-white/10 px-5">
        <Link href="/" aria-label="Ai4All home">
          <Logo dark />
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4 scroll-thin">
        {nav.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/admin" && item.href !== "/instructor" && pathname.startsWith(item.href + "/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors",
                active
                  ? "bg-white/10 text-white"
                  : "text-white/65 hover:bg-white/[0.06] hover:text-white",
              )}
            >
              <span className={active ? "text-teal-300" : "text-white/50"}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-3">
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-white/[0.06] px-2.5 py-2">
          <FlaskConical className="h-3.5 w-3.5 shrink-0 text-teal-300" />
          <p className="text-[11px] leading-tight text-white/60">
            Interactive prototype
            <br />
            <span className="text-white/40">Demonstration data only</span>
          </p>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-medium text-white/55 hover:bg-white/[0.06] hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" /> Log out
        </button>
        <button
          onClick={resetDemo}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-medium text-white/55 hover:bg-white/[0.06] hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset demo data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] bg-navy-950 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[264px] animate-fade-in bg-navy-950">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 rounded p-1 text-white/70 hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur md:px-8">
          <button
            className="rounded-md p-2 text-ink-muted hover:bg-navy-50 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-semibold text-navy-900">{title}</h1>
          </div>

          <Badge tone="warning" className="hidden sm:inline-flex">
            Prototype
          </Badge>

          <div className="relative">
            <Button variant="secondary" size="sm" onClick={() => setSwitcher((v) => !v)} className="hidden md:inline-flex">
              <FlaskConical className="h-3.5 w-3.5" /> Switch demo
              <ChevronDown className="h-3.5 w-3.5 text-ink-faint" />
            </Button>
            {switcher && (
              <div className="absolute right-0 mt-2 w-72 animate-fade-up overflow-hidden rounded-xl border border-line bg-white shadow-lift">
                <p className="border-b border-line px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Demonstration accounts
                </p>
                <div className="max-h-[360px] overflow-y-auto p-1.5">
                  {[
                    ["u-student", "New student", "Amara Silva"],
                    ["u-learner", "Student learning", "Dinuka Jayasuriya"],
                    ["u-eligible", "Eligible for certificate", "Nethmi Rajapaksa"],
                    ["u-pending", "Pending certificate", "Kavindu Fernando"],
                    ["u-approved", "Approved certificate", "Ishara Weerasinghe"],
                    ["u-instructor", "Instructor", "Dr. Nadeesha Perera"],
                    ["u-admin", "Administrator", "Rohan Wickramasinghe"],
                  ].map(([id, label, name]) => (
                    <button
                      key={id}
                      onClick={() => switchDemo(id)}
                      className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-navy-50"
                    >
                      <Avatar name={name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink">{name}</span>
                        <span className="block truncate text-[11px] text-ink-subtle">{label}</span>
                      </span>
                      {user.id === id && <span className="text-[10px] font-semibold text-teal-600">CURRENT</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setBell((v) => !v)}
              className="relative rounded-md p-2 text-ink-muted hover:bg-navy-50"
              aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
            >
              <Bell className="h-[18px] w-[18px]" />
              {unread > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-teal-600 px-1 text-[9px] font-bold text-white">
                  {unread}
                </span>
              )}
            </button>
            {bell && (
              <div className="absolute right-0 mt-2 w-[340px] animate-fade-up overflow-hidden rounded-xl border border-line bg-white shadow-lift">
                <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                  <p className="text-[13px] font-semibold text-navy-900">Notifications</p>
                  <button onClick={markAllRead} className="text-[11px] font-medium text-navy-600 hover:underline">
                    Mark all read
                  </button>
                </div>
                <div className="max-h-[320px] overflow-y-auto">
                  {items.length === 0 && <p className="px-4 py-6 text-center text-sm text-ink-subtle">No notifications yet.</p>}
                  {items.map((n) => (
                    <Link
                      key={n.id}
                      href={n.href ?? "#"}
                      className={cn(
                        "block border-b border-line/70 px-4 py-3 last:border-0 hover:bg-navy-50/60",
                        !n.read && "bg-teal-50/40",
                      )}
                    >
                      <div className="flex items-start gap-2">
                        {!n.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />}
                        <div>
                          <p className="text-[13px] font-medium text-navy-900">{n.title}</p>
                          <p className="mt-0.5 line-clamp-2 text-[12px] text-ink-muted">{n.body}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setMenu((v) => !v)}
              className="flex items-center gap-2 rounded-lg p-1 pl-1 hover:bg-navy-50"
              aria-label="Account menu"
            >
              <Avatar name={user.name} size="md" />
              <div className="hidden text-left xl:block">
                <p className="text-[12.5px] font-medium leading-tight text-ink">{user.name}</p>
                <p className="text-[11px] capitalize leading-tight text-ink-subtle">{user.role}</p>
              </div>
              <ChevronDown className="hidden h-3.5 w-3.5 text-ink-faint xl:block" />
            </button>
            {menu && (
              <div className="absolute right-0 mt-2 w-56 animate-fade-up overflow-hidden rounded-xl border border-line bg-white shadow-lift">
                <div className="border-b border-line px-4 py-3">
                  <p className="text-sm font-medium text-ink">{user.name}</p>
                  <p className="truncate text-xs text-ink-subtle">{user.email}</p>
                </div>
                <div className="p-1.5">
                  {user.role === "student" && (
                    <Link href="/profile" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-ink-muted hover:bg-navy-50">
                      <User className="h-4 w-4" /> Profile
                    </Link>
                  )}
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-ink-muted hover:bg-navy-50"
                  >
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
