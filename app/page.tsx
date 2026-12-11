import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Languages,
  MessageSquareText,
  PlayCircle,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge, Card, LinkButton, Logo } from "@/components/ui";
import { CourseArt } from "@/components/course-art";
import { COURSES } from "@/lib/content";
import { getSessionUser } from "@/lib/auth";

const FAQ = [
  {
    q: "Is Ai4All a certified academic programme?",
    a: "This build is a demonstration prototype. Certificates show the Ai4All demonstration label and are not accredited qualifications. Accreditation is a future production step.",
  },
  {
    q: "Which languages are supported?",
    a: "The sample course includes lesson titles, descriptions and notes in English, Sinhala and Tamil. Progress is tracked per language track, so a learner can study in the language they prefer.",
  },
  {
    q: "How does the AI learning assistant work?",
    a: "The assistant receives the current lesson notes and your question, then explains the topic in your preferred language. When no live AI key is configured, the prototype uses clearly labelled demonstration answers so a walkthrough is never blocked.",
  },
  {
    q: "What does a demonstration account include?",
    a: "Student, instructor and administrator accounts are predefined for local demonstrations. The student accounts cover a new learner, a learner in progress, and learners at each certificate stage.",
  },
  {
    q: "How is a certificate verified?",
    a: "Every approved certificate carries a unique identifier and a QR code. The code opens a public verification page that reads the approved record from the shared demonstration store.",
  },
];

export default async function LandingPage() {
  const user = await getSessionUser();
  const home = user?.role === "admin" ? "/admin" : user?.role === "instructor" ? "/instructor" : "/dashboard";

  return (
    <div className="bg-white">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-8 px-5">
          <Link href="/" aria-label="Ai4All home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-6 text-[13.5px] font-medium text-ink-muted md:flex">
            <a href="#courses" className="hover:text-navy-800">Courses</a>
            <a href="#languages" className="hover:text-navy-800">Languages</a>
            <a href="#assistant" className="hover:text-navy-800">AI assistant</a>
            <a href="#certificates" className="hover:text-navy-800">Certificates</a>
            <a href="#faq" className="hover:text-navy-800">FAQ</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <LinkButton href={home} size="md">Go to {user.role === "admin" ? "admin" : user.role === "instructor" ? "instructor" : "dashboard"}</LinkButton>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-lg px-3 py-2 text-[13.5px] font-medium text-ink-muted hover:bg-navy-50 hover:text-navy-800 sm:block"
                >
                  Sign in
                </Link>
                <LinkButton href="/register" size="md">Get started</LinkButton>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-line bg-[#fafbfd]">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-teal-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-[360px] w-[360px] rounded-full bg-navy-100/40 blur-3xl" />
        <div className="relative mx-auto grid max-w-[1200px] gap-12 px-5 py-14 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-20">
          <div className="animate-fade-up">
            <div className="mb-5 flex items-center gap-2">
              <Badge tone="teal">
                <Sparkles className="h-3 w-3" /> AI-powered learning
              </Badge>
            </div>
            <h1 className="max-w-[560px] text-[40px] font-semibold leading-[1.08] tracking-[-0.035em] text-navy-950 sm:text-[52px]">
              Learn AI in the language you think in.
            </h1>
            <p className="mt-5 max-w-[520px] text-[16px] leading-7 text-ink-muted">
              Ai4All brings clear, practical artificial intelligence lessons to every learner — in English,
              Sinhala and Tamil — with a patient study assistant and verifiable digital certificates.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <LinkButton href="/register" size="lg">
                Start learning <ArrowRight className="h-4 w-4" />
              </LinkButton>
              <Link
                href="#courses"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-line-strong bg-white px-5 text-sm font-medium text-navy-800 hover:bg-navy-50"
              >
                <PlayCircle className="h-4 w-4 text-teal-600" /> Explore the courses
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] text-ink-subtle">
              <span className="flex flex-wrap items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" /> English
                <span className="font-si text-[13px]">සිංහල</span>·<span className="font-ta text-[13px]">தமிழ்</span>
              </span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-teal-600" /> Guided lessons and quizzes</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-teal-600" /> QR-verifiable certificates</span>
            </div>
          </div>

          <div className="relative animate-fade-in">
            <div className="absolute -inset-3 rounded-2xl bg-gradient-to-br from-navy-200/40 to-teal-200/30 blur-xl" />
            <Card className="relative overflow-hidden p-0 shadow-lift">
              <div className="flex items-center justify-between border-b border-line bg-[#fbfcfe] px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#e4e7ec]" />
                  <span className="h-2 w-2 rounded-full bg-[#e4e7ec]" />
                  <span className="h-2 w-2 rounded-full bg-[#e4e7ec]" />
                </div>
                <p className="text-[11px] font-medium text-ink-subtle">Ai4All Learning Space</p>
                <span className="flex items-center gap-1 text-[10px] font-medium text-ink-faint">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-500" /> Sample workspace
                </span>
              </div>
              <div className="grid grid-cols-[1.35fr_1fr]">
                <div className="border-r border-line p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Continue learning</p>
                  <p className="mt-1 text-[15px] font-semibold tracking-[-0.02em] text-navy-900">AI Fundamentals</p>
                  <div className="mt-3 space-y-2.5">
                    {[
                      ["What is Artificial Intelligence?", true],
                      ["Everyday applications of AI", true],
                      ["Introduction to Machine Learning", false],
                    ].map(([label, done]) => (
                      <div key={String(label)} className="flex items-center gap-2 rounded-lg border border-line px-2.5 py-2">
                        <span
                          className={
                            done
                              ? "flex h-5 w-5 items-center justify-center rounded-full bg-teal-100 text-teal-700"
                              : "flex h-5 w-5 items-center justify-center rounded-full border border-line text-[9px] font-semibold text-ink-faint"
                          }
                        >
                          {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : "3"}
                        </span>
                        <span className="text-[11px] font-medium leading-tight text-ink-muted">{label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-[10px] text-ink-subtle">
                      <span>Course progress</span>
                      <span className="font-semibold text-navy-800">42%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#eef1f6]">
                      <div className="h-1.5 w-[42%] rounded-full bg-navy-700" />
                    </div>
                  </div>
                </div>
                <div className="flex flex-col bg-[#fbfcfe] p-4">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-teal-600 text-white">
                      <Sparkles className="h-3 w-3" />
                    </span>
                    <span className="text-[10px] font-semibold text-navy-900">Study assistant</span>
                  </div>
                  <div className="mt-3 rounded-lg rounded-tl-sm border border-line bg-white p-2.5 text-[10.5px] leading-relaxed text-ink-muted">
                    A model learns patterns from examples. For spam detection, it studies emails already marked spam.
                  </div>
                  <div className="mt-2 rounded-lg rounded-br-sm bg-navy-800 p-2.5 text-[10.5px] leading-relaxed text-white/90">
                    Explain that in Sinhala, please.
                  </div>
                  <div className="mt-auto pt-3">
                    <div className="flex items-center gap-1.5 rounded-md border border-dashed border-teal-200 bg-teal-50 px-2 py-1.5">
                      <Languages className="h-3 w-3 shrink-0 text-teal-700" />
                      <span className="text-[10px] text-teal-800">Answering in</span>
                      <span className="font-si text-[10.5px] font-semibold leading-tight text-teal-900">සිංහල</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white py-10">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-6 px-5 sm:grid-cols-4">
          {[
            [BookOpen, "3 modules", "Six guided lessons"],
            [Languages, "3 languages", "Per-language progress"],
            [MessageSquareText, "AI assistant", "Lesson-aware help"],
            [Award, "Digital certificates", "QR verification"],
          ].map(([Icon, title, sub]) => (
            <div key={String(title)} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13.5px] font-semibold text-navy-900">{title as string}</p>
                <p className="text-[12px] text-ink-subtle">{sub as string}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="courses" className="bg-[#fafbfd] py-20">
        <div className="mx-auto max-w-[1200px] px-5">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-teal-700">Featured courses</p>
              <h2 className="text-[30px] font-semibold tracking-[-0.03em] text-navy-950">Start with a strong foundation</h2>
              <p className="mt-2 max-w-[520px] text-sm text-ink-muted">
                Two entry points into the same six-lesson sample course, so progress stays consistent.
              </p>
            </div>
            <LinkButton href="/catalog" variant="secondary">
              View catalog <ArrowRight className="h-4 w-4" />
            </LinkButton>
          </div>
          <p className="mb-4 text-[11px] text-ink-faint">Both catalog entries open the same sample course; this is a demonstration content set.</p>
          <div className="grid gap-6 md:grid-cols-2">
            {COURSES.map((course) => (
              <Card key={course.id} className="group overflow-hidden p-0 transition-shadow hover:shadow-lift">
                <div className="relative h-[168px] w-full overflow-hidden">
                  <CourseArt accent={course.accent} />
                  <div className="absolute left-4 top-4">
                    <Badge tone="neutral" className="bg-white/95 text-navy-800">
                      {course.difficulty}
                    </Badge>
                  </div>

                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-navy-900">{course.title}</h3>
                    <span className="shrink-0 text-[11px] text-ink-subtle" title="Estimated full-course duration">{course.hours} h estimated</span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-6 text-ink-muted">{course.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {course.topics.map((t) => (
                      <Badge key={t} tone="navy">{t}</Badge>
                    ))}
                  </div>
                  <p className="mt-2 text-[10.5px] text-ink-faint">Sample video lessons total about 30 minutes.</p>
                  <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5">
                    <span className="text-[12px] text-ink-subtle">
                      {course.instructor} · English · සිංහල · தமிழ்
                    </span>
                    <LinkButton href={`/learn/${course.canonicalId}`} size="sm">
                      View course
                    </LinkButton>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="languages" className="border-y border-line bg-white py-20">
        <div className="mx-auto max-w-[1200px] px-5">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-teal-700">Multilingual by design</p>
              <h2 className="text-[30px] font-semibold tracking-[-0.03em] text-navy-950">One course. Three languages. Progress that follows you.</h2>
              <p className="mt-3 text-sm leading-7 text-ink-muted">
                Choose a language track before you start a lesson. Ai4All records your video completion and quiz
                result against that track, so finishing in Sinhala counts as finishing the course — without
                resetting progress in the other languages.
              </p>
              <ul className="mt-5 space-y-2.5">
                {[
                  "Lesson titles, descriptions and notes written for each language",
                  "The AI assistant answers in the language you select",
                  "Switch tracks at any time without losing work",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-[13.5px] text-ink-muted">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { code: "EN", label: "English", body: "Artificial intelligence is already part of everyday life.", cls: "font-sans" },
                { code: "SI", label: "සිංහල", body: "කෘත්‍රිම බුද්ධිය දැනටමත් එදිනෙදා ජීවිතයේ කොටසක් වේ.", cls: "font-si" },
                { code: "TA", label: "தமிழ்", body: "செயற்கை நுண்ணறிவு ஏற்கனவே அன்றாட வாழ்வின் ஒரு பகுதி.", cls: "font-ta" },
              ].map((lang) => (
                <Card key={lang.code} className="p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">{lang.code}</span>
                    <Languages className="h-3.5 w-3.5 text-ink-faint" />
                  </div>
                  <p className="mb-2 text-[13px] font-semibold text-navy-900">{lang.label}</p>
                  <p className={`${lang.cls} text-[12.5px] leading-6 text-ink-muted`}>{lang.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="assistant" className="bg-[#fafbfd] py-20">
        <div className="mx-auto grid max-w-[1200px] gap-12 px-5 lg:grid-cols-2 lg:items-center">
          <Card className="overflow-hidden p-0">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-600 text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-navy-900">AI learning assistant</p>
                <p className="text-[10.5px] text-ink-subtle">Lesson: Introduction to Machine Learning</p>
              </div>
              <Badge tone="success" className="ml-auto">Live or demo mode</Badge>
            </div>
            <div className="space-y-3 bg-[#fbfcfe] p-5">
              <div className="ml-auto max-w-[80%] rounded-xl rounded-br-sm bg-navy-800 px-3.5 py-2.5 text-[12.5px] text-white">
                Give me a simple example of supervised learning.
              </div>
              <div className="max-w-[85%] rounded-xl rounded-tl-sm border border-line bg-white px-3.5 py-2.5 text-[12.5px] leading-relaxed text-ink-muted">
                Think of a teacher with a stack of labelled photos: “cat” or “dog”. The model studies the labels
                and learns the visual differences. Later, it labels a new photo it has never seen. That is
                supervised learning: learning from examples that already have the answer.
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["Explain this lesson", "Give me an example", "Explain in Sinhala"].map((s) => (
                  <span key={s} className="rounded-full border border-line bg-white px-2.5 py-1 text-[11px] text-ink-muted">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </Card>
          <div>
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-teal-700">AI learning assistant</p>
            <h2 className="text-[30px] font-semibold tracking-[-0.03em] text-navy-950">A patient tutor that knows the lesson.</h2>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              The assistant receives the current lesson notes, the language you selected and a short slice of the
              conversation. It gives simple explanations and examples — and it says when it is unsure.
            </p>
            <div className="mt-6 space-y-3">
              {[
                ["Stays on the lesson", "Answers are grounded in the lesson you are reading, not the open web."],
                ["Answers in your language", "English, Sinhala and Tamil responses from the same panel."],
                ["Closed during assessments", "Access is blocked while a quiz attempt is active, then restored."],
              ].map(([title, body]) => (
                <div key={title} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-navy-50 text-navy-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-[13px] font-medium text-navy-900">{title}</p>
                    <p className="text-[12.5px] text-ink-muted">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="certificates" className="border-y border-line bg-white py-20">
        <div className="mx-auto grid max-w-[1200px] gap-12 px-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-teal-700">Digital certificates</p>
            <h2 className="text-[30px] font-semibold tracking-[-0.03em] text-navy-950">Finish the track. Request. Get approved. Verify.</h2>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              When a learner completes every lesson and passes the assessment in one language track, a certificate
              request goes to the administrator. Approval creates a unique certificate with a QR code that opens a
              public verification page.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                [ClipboardCheck, "Complete", "Lessons and quiz"],
                [BadgeCheck, "Approve", "Administrator review"],
                [QrCode, "Verify", "Public QR check"],
              ].map(([Icon, title, body]) => (
                <Card key={String(title)} className="p-4">
                  <Icon className="h-5 w-5 text-navy-700" />
                  <p className="mt-2 text-[13px] font-semibold text-navy-900">{title as string}</p>
                  <p className="text-[12px] text-ink-subtle">{body as string}</p>
                </Card>
              ))}
            </div>
          </div>
          <Card className="relative overflow-hidden border-navy-200 bg-navy-950 p-0">
            <div className="pointer-events-none absolute inset-0 opacity-[0.14]">
              <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full border border-teal-300" />
              <div className="absolute -right-2 -top-2 h-32 w-32 rounded-full border border-teal-300" />
            </div>
            <div className="border-b border-white/10 px-6 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-300">Certificate of completion</p>
            </div>
            <div className="px-6 py-7">
              <p className="text-[11px] text-white/50">This certifies that</p>
              <p className="mt-1 text-[24px] font-semibold tracking-[-0.02em] text-white">Nethmi Rajapaksa</p>
              <p className="mt-4 text-[11px] text-white/50">has completed the course</p>
              <p className="text-[16px] font-medium text-white">AI Fundamentals</p>
              <div className="mt-6 flex items-end justify-between">
                <div>
                  <p className="text-[10px] text-white/40">Certificate ID</p>
                  <p className="font-mono text-[11px] text-teal-200">AI4ALL-2026-0142</p>
                  <p className="mt-3 text-[10px] text-white/40">Issued 14 November 2026</p>
                </div>
                <div className="grid grid-cols-5 gap-0.5 rounded bg-white p-1.5">
                  {Array.from({ length: 25 }).map((_, i) => (
                    <span key={i} className={`h-1 w-1 ${i % 3 === 0 ? "bg-navy-950" : "bg-white"}`} />
                  ))}
                </div>
              </div>
              <p className="mt-6 text-[9px] uppercase tracking-[0.16em] text-white/30">
                Demonstration certificate · Not an accredited qualification
              </p>
            </div>
          </Card>
        </div>
      </section>

      <section className="bg-[#fafbfd] py-20">
        <div className="mx-auto max-w-[1200px] px-5">
          <div className="mb-10 text-center">
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-teal-700">How it works</p>
            <h2 className="text-[30px] font-semibold tracking-[-0.03em] text-navy-950">Three steps from curious to certified</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              ["01", "Choose a language and a course", "Pick English, Sinhala or Tamil, then open AI Fundamentals. Your progress is stored against that track."],
              ["02", "Learn with lessons and the AI assistant", "Watch short demonstration lessons, read the notes and ask the assistant to explain anything that is unclear."],
              ["03", "Pass the quiz and request your certificate", "Score 60% or more, request your certificate, and the administrator reviews it before a verifiable PDF is issued."],
            ].map(([num, title, body], i) => (
              <div key={num} className="relative rounded-xl border border-line bg-white p-6 shadow-card">
                <span className="text-[12px] font-semibold text-teal-600">{num}</span>
                <h3 className="mt-2 text-[15px] font-semibold text-navy-900">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-6 text-ink-muted">{body}</p>
                {i < 2 && (
                  <ArrowRight className="absolute -right-4 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-ink-faint md:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="border-t border-line bg-white py-20">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-teal-700">Questions</p>
            <h2 className="text-[30px] font-semibold tracking-[-0.03em] text-navy-950">Frequently asked</h2>
            <p className="mt-3 text-sm text-ink-muted">
              Need help during a demonstration? Write to{" "}
              <a className="font-medium text-navy-700 underline decoration-navy-200 underline-offset-2" href="mailto:support@ai4all.demo">
                support@ai4all.demo
              </a>
              . This is a demonstration contact, not a live support service.
            </p>
          </div>
          <div className="divide-y divide-line rounded-xl border border-line">
            {FAQ.map((item) => (
              <details key={item.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-[14px] font-medium text-navy-900">
                  {item.q}
                  <span className="text-ink-faint transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 max-w-[640px] text-[13px] leading-6 text-ink-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white pb-20">
        <div className="mx-auto max-w-[1200px] px-5">
          <div className="relative overflow-hidden rounded-2xl bg-navy-950 px-6 py-12 md:px-12">
            <div className="pointer-events-none absolute -right-20 -top-24 h-[320px] w-[320px] rounded-full border border-teal-400/20" />
            <div className="pointer-events-none absolute -right-6 -top-10 h-[220px] w-[220px] rounded-full border border-teal-400/15" />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-[560px]">
                <h2 className="text-[26px] font-semibold tracking-[-0.03em] text-white">See the full Ai4All experience</h2>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  Use a demonstration account to explore the student dashboard, the AI assistant and the complete
                  certificate approval workflow in under ten minutes.
                </p>
              </div>
              <div className="flex gap-3">
                <LinkButton href="/login" variant="teal" size="lg">Explore the demo</LinkButton>
                <LinkButton href="/register" variant="secondary" size="lg" className="border-white/20 bg-white/10 text-white hover:bg-white/15">
                  Create account
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-[#fafbfd]">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-[260px] text-[12.5px] leading-6 text-ink-subtle">
              A multilingual learning platform for artificial intelligence. This is an interactive demonstration
              build with synthetic data.
            </p>
            <div className="mt-4 flex gap-2">
              <Badge tone="navy">English</Badge>
              <Badge tone="navy">සිංහල</Badge>
              <Badge tone="navy">தமிழ்</Badge>
            </div>
          </div>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-navy-900">Platform</p>
            <ul className="mt-3 space-y-2 text-[12.5px] text-ink-subtle">
              <li><a href="#courses" className="hover:text-navy-800">Courses</a></li>
              <li><a href="#assistant" className="hover:text-navy-800">AI assistant</a></li>
              <li><a href="#certificates" className="hover:text-navy-800">Certificates</a></li>
              <li><Link href="/login" className="hover:text-navy-800">Sign in</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-navy-900">Learn</p>
            <ul className="mt-3 space-y-2 text-[12.5px] text-ink-subtle">
              <li><a href="#languages" className="hover:text-navy-800">Languages</a></li>
              <li><a href="#faq" className="hover:text-navy-800">FAQ</a></li>
              <li><Link href="/register" className="hover:text-navy-800">Create an account</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-navy-900">Support</p>
            <ul className="mt-3 space-y-2 text-[12.5px] text-ink-subtle">
              <li><a href="mailto:support@ai4all.demo" className="hover:text-navy-800">Contact support</a></li>
              <li><Link href="/help" className="hover:text-navy-800">Help centre</Link></li>
              <li><Link href="/verify" className="hover:text-navy-800">Verify a certificate</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-5 py-4 text-[11.5px] text-ink-faint">
            <p>© 2026 Ai4All. Demonstration prototype with synthetic data.</p>
            <p className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> No real student records are used.</p>
            <p className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> Designed for management review</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
