import Link from "next/link";
import { Logo } from "@/components/ui";
import { RegisterForm } from "@/components/register-form";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafbfd]">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-5">
          <Link href="/" aria-label="Ai4All home">
            <Logo />
          </Link>
          <p className="text-[13px] text-ink-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-navy-700 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-[1100px] flex-1 items-center px-5 py-12">
        <div className="grid w-full gap-12 lg:grid-cols-[1fr_460px] lg:items-center">
          <div className="max-w-[480px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-teal-700">Create an account</p>
            <h1 className="mt-2 text-[34px] font-semibold leading-[1.12] tracking-[-0.035em] text-navy-950">
              Your first AI lesson is three minutes away.
            </h1>
            <p className="mt-4 text-sm leading-7 text-ink-muted">
              This is a demonstration registration. The account is stored in the local prototype data store and can
              be removed by resetting the demo data.
            </p>
            <ul className="mt-6 space-y-2 text-[13px] text-ink-muted">
              {[
                "No email verification in the prototype",
                "Choose your preferred learning language",
                "Start with AI Fundamentals immediately",
              ].map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <RegisterForm />
        </div>
      </main>
    </div>
  );
}
