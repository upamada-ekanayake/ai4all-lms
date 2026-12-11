import Link from "next/link";
import { BookOpen, Bot, ClipboardCheck, Mail, MessageSquare, Monitor, RotateCcw, ShieldCheck } from "lucide-react";
import { Card, LinkButton } from "@/components/ui";

const FAQ = [
  ["How do I change the course language?", "Open any lesson and use the language selector in the course header. Your progress for that language track loads immediately. Progress in other languages is kept separately."],
  ["Why is the AI assistant unavailable?", "The assistant is locked while a quiz attempt is active. Submit the quiz and the panel returns. This rule is enforced by the server."],
  ["How do I reach 100% progress?", "Complete all six lessons in one language track and pass the assessment with 60% or more. Lesson progress requires 90% of the sample video, or the labelled demo control."],
  ["How do I get my certificate?", "Become eligible, then request the certificate from My Certificates. An administrator approves or rejects the request. Approved certificates include a PDF and a QR verification link."],
  ["Can I download a certificate for another student?", "No. Downloads are limited to the owner and staff accounts. Certificate pages are public only through verification, which shows a demonstration label."],
  ["Is my data real?", "No. All names, records and certificates are synthetic demonstration data. Do not enter real personal information."],
];

export default function HelpPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Help & support</h2>
        <p className="mt-1 text-[13px] text-ink-subtle">Guidance for the demonstration environment and common questions.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          [BookOpen, "Course help", "Lesson navigation, language tracks and progress.", "/my-courses"],
          [Bot, "AI assistant", "How to ask a question and when it is locked.", "/assistant"],
          [ClipboardCheck, "Certificates", "Eligibility, requests, approval and verification.", "/certificates"],
        ].map(([Icon, title, body, href]) => (
          <Link key={String(title)} href={href as string} className="rounded-xl border border-line bg-white p-4 shadow-card transition hover:border-navy-200 hover:shadow-lift">
            <Icon className="h-4 w-4 text-navy-600" />
            <p className="mt-2 text-[13px] font-semibold text-navy-900">{title as string}</p>
            <p className="mt-0.5 text-[11px] leading-5 text-ink-subtle">{body as string}</p>
          </Link>
        ))}
      </div>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-line px-5 py-3.5">
          <h3 className="text-[13px] font-semibold text-navy-900">Frequently asked questions</h3>
        </div>
        <div className="divide-y divide-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group px-5 py-3.5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-4 text-[12.5px] font-medium text-navy-900">
                {q}
                <span className="text-ink-faint transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-1.5 max-w-[700px] text-[11.5px] leading-6 text-ink-muted">{a}</p>
            </details>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-navy-900"><Mail className="h-4 w-4 text-navy-600" /> Contact support</h3>
          <p className="mt-1.5 text-[11.5px] leading-5 text-ink-subtle">
            This prototype does not send email. For a demonstration, contact the platform owner directly.
          </p>
          <div className="mt-2 space-y-1 text-[11.5px] text-ink-muted">
            <p>Support: <a href="mailto:support@ai4all.demo" className="font-medium text-navy-700 underline decoration-navy-200 underline-offset-2">support@ai4all.demo</a></p>
            <p>Hours: weekdays, 09:00–17:00 (demonstration only)</p>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-md border border-dashed border-line-strong bg-[#fbfcfe] px-2.5 py-2 text-[10px] text-ink-faint">
            <MessageSquare className="h-3 w-3" /> Live chat is a future production feature.
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-navy-900"><Monitor className="h-4 w-4 text-navy-600" /> Demonstration tips</h3>
          <ul className="mt-2 space-y-1.5 text-[11px] leading-5 text-ink-subtle">
            <li>• Use “Switch demo” in the header to move between roles quickly.</li>
            <li>• The pending and approved student accounts are ready for certificate walkthroughs.</li>
            <li>• Use Presentation tools (bottom right) to switch accounts, load a scenario or reset the data.</li>
            <li>• Open the course in Sinhala or Tamil to show multilingual content.</li>
          </ul>
          <div className="mt-3 flex items-center gap-1.5 text-[10px] text-ink-faint">
            <RotateCcw className="h-3 w-3" /> Reset requires confirmation and does not touch project files.
          </div>
          <LinkButton href="/login" variant="secondary" size="sm" className="mt-3">Open demo login</LinkButton>
        </Card>
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-line bg-white px-4 py-3 text-[10.5px] leading-5 text-ink-faint">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
        Accessibility: pages use keyboard-focusable controls, visible focus rings, labelled inputs and colour contrast
        reviewed for the demonstration. Formal WCAG audit is deferred.
      </div>
    </div>
  );
}
