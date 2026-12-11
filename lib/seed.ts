import type {
  Activity,
  Batch,
  Certificate,
  CertificateRequest,
  DB,
  Language,
  Notification,
  QuizAttempt,
  TrackProgress,
  User,
} from "./types";
import { ALL_LESSONS, CANONICAL_COURSE_ID, QUIZ_QUESTIONS } from "./content";

const COURSE_TITLE = "AI Fundamentals";

function daysAgo(n: number, hour = 9) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function answersWithCorrect(count: number) {
  const answers: Record<string, number> = {};
  QUIZ_QUESTIONS.forEach((q, i) => {
    answers[q.id] = i < count ? q.correct : (q.correct + 1) % q.options.length;
  });
  return answers;
}

function makeTrack(
  userId: string,
  language: Language,
  completed: number,
  quizScore: number | null,
  lastLessonId: string | null = null,
): TrackProgress {
  const lessons: TrackProgress["lessons"] = {};
  // Spread seeded completions across the term so weekly charts show a realistic history.
  const spread = [...userId].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 16;
  ALL_LESSONS.forEach((lesson, index) => {
    if (index < completed) {
      lessons[lesson.id] = {
        watched: 100,
        completed: true,
        completedAt: daysAgo(2 + (completed - index - 1) * 6 + spread),
        coverage: [[0, 100]],
      };
    }
  });
  const next = ALL_LESSONS[completed];
  if (next) lessons[next.id] = { watched: 42, completed: false, coverage: [[0, 42]] };
  return {
    userId,
    courseId: CANONICAL_COURSE_ID,
    language,
    lessons,
    quizPassed: quizScore !== null && quizScore >= 60,
    bestScore: quizScore,
    lastLessonId: lastLessonId ?? ALL_LESSONS[Math.min(completed, ALL_LESSONS.length - 1)].id,
    lastActiveAt: daysAgo(1),
  };
}

function attempt(
  id: string,
  userId: string,
  score: number,
  warnings: number,
  submittedDaysAgo: number,
  language: Language = "en",
): QuizAttempt {
  const correct = Math.round((score / 100) * QUIZ_QUESTIONS.length);
  return {
    id,
    userId,
    courseId: CANONICAL_COURSE_ID,
    language,
    answers: answersWithCorrect(correct),
    score,
    passed: score >= 60,
    startedAt: daysAgo(submittedDaysAgo, 10),
    submittedAt: daysAgo(submittedDaysAgo, 10),
    active: false,
    warnings,
    aiBlockedAttempts: 0,
  };
}

const demoPassword = "Demo123!";

export function seedDatabase(): DB {
  const users: User[] = [
    {
      id: "u-student",
      name: "Amara Silva",
      email: "student@demo.ai4all.test",
      password: demoPassword,
      role: "student",
      language: "en",
      batchId: "b1",
      status: "active",
      joinedAt: daysAgo(12),
    },
    {
      id: "u-learner",
      name: "Dinuka Jayasuriya",
      email: "learner@demo.ai4all.test",
      password: demoPassword,
      role: "student",
      language: "en",
      batchId: "b1",
      status: "active",
      joinedAt: daysAgo(21),
    },
    {
      id: "u-eligible",
      name: "Nethmi Rajapaksa",
      email: "eligible@demo.ai4all.test",
      password: demoPassword,
      role: "student",
      language: "en",
      batchId: "b2",
      status: "active",
      joinedAt: daysAgo(34),
    },
    {
      id: "u-pending",
      name: "Kavindu Fernando",
      email: "pending@demo.ai4all.test",
      password: demoPassword,
      role: "student",
      language: "en",
      batchId: "b2",
      status: "active",
      joinedAt: daysAgo(40),
    },
    {
      id: "u-approved",
      name: "Ishara Weerasinghe",
      email: "approved@demo.ai4all.test",
      password: demoPassword,
      role: "student",
      language: "si",
      batchId: "b3",
      status: "active",
      joinedAt: daysAgo(52),
    },
    {
      id: "u-instructor",
      name: "Dr. Nadeesha Perera",
      email: "instructor@demo.ai4all.test",
      password: demoPassword,
      role: "instructor",
      language: "en",
      status: "active",
      joinedAt: daysAgo(120),
      title: "Lead Instructor, AI Foundations",
    },
    {
      id: "u-instructor-2",
      name: "Prof. Arjun Kumar",
      email: "arjun@demo.ai4all.test",
      password: demoPassword,
      role: "instructor",
      language: "ta",
      status: "active",
      joinedAt: daysAgo(150),
      title: "Instructor, Data & Machine Learning",
    },
    {
      id: "u-admin",
      name: "Rohan Wickramasinghe",
      email: "admin@demo.ai4all.test",
      password: demoPassword,
      role: "admin",
      language: "en",
      status: "active",
      joinedAt: daysAgo(200),
      title: "Platform Administrator",
    },
  ];

  const synthetic: [string, string, Language, string, "active" | "inactive", number][] = [
    ["Tharindu Bandara", "tharindu", "si", "b1", "active", 9],
    ["Hasini Gunasekara", "hasini", "en", "b1", "active", 14],
    ["Mohamed Rizwan", "rizwan", "ta", "b1", "active", 18],
    ["Sanduni Herath", "sanduni", "si", "b2", "active", 22],
    ["Chathura Mendis", "chathura", "en", "b2", "active", 26],
    ["Anjali Sivakumar", "anjali", "ta", "b2", "active", 31],
    ["Ruwan Abeysekara", "ruwan", "si", "b3", "active", 36],
    ["Fathima Nazeer", "fathima", "ta", "b3", "active", 41],
    ["Kasun Perera", "kasun", "en", "b1", "inactive", 47],
    ["Dilini Wijesinghe", "dilini", "si", "b1", "active", 52],
    ["Ahamed Farook", "ahamed", "ta", "b2", "active", 58],
    ["Piumi Karunaratne", "piumi", "en", "b2", "active", 63],
    ["Nuwan Dissanayake", "nuwan", "si", "b3", "inactive", 69],
    ["Sharmila Thevar", "sharmila", "ta", "b3", "active", 74],
    ["Bimal Gunathilaka", "bimal", "si", "b1", "active", 80],
    ["Thilini Ekanayake", "thilini", "en", "b2", "active", 86],
    ["Vishnu Raj", "vishnu", "ta", "b3", "active", 91],
    ["Malith Senanayake", "malith", "si", "b1", "active", 97],
    ["Sachini Alwis", "sachini", "en", "b2", "active", 103],
    ["Yasas Ranasinghe", "yasas", "si", "b3", "active", 110],
  ];

  synthetic.forEach(([name, handle, language, batchId, status, joined], i) => {
    users.push({
      id: `u-s${i + 1}`,
      name,
      email: `${handle}@student.ai4all.test`,
      password: demoPassword,
      role: "student",
      language,
      batchId,
      status,
      joinedAt: daysAgo(joined),
    });
  });

  const progress: TrackProgress[] = [
    makeTrack("u-student", "en", 1, null, "m1l2"),
    makeTrack("u-learner", "en", 3, null, "m2l2"),
    makeTrack("u-eligible", "en", 6, 80, "m3l2"),
    makeTrack("u-pending", "en", 6, 80, "m3l2"),
    makeTrack("u-approved", "si", 6, 80, "m3l2"),
    makeTrack("u-learner", "si", 1, null, "m1l1"),
  ];

  // A spread of progress for synthetic students so analytics look alive.
  const spread = [6, 5, 4, 6, 3, 2, 5, 4, 1, 6, 3, 0, 2, 4, 5, 1, 6, 3, 2, 0];
  spread.forEach((done, i) => {
    if (done === 0) return;
    const lang = users.find((u) => u.id === `u-s${i + 1}`)?.language ?? "en";
    progress.push(makeTrack(`u-s${i + 1}`, lang, done, done === 6 ? 80 : null));
  });

  const attempts: QuizAttempt[] = [
    attempt("att-learner", "u-learner", 40, 1, 3),
    attempt("att-eligible", "u-eligible", 80, 0, 5),
    attempt("att-pending", "u-pending", 100, 2, 4),
    attempt("att-approved", "u-approved", 80, 0, 12, "si"),
  ];
  progress.forEach((track, index) => {
    if (!track.userId.startsWith("u-s") || !track.quizPassed) return;
    attempts.push(
      attempt(
        `att-${track.userId}-${track.language}`,
        track.userId,
        track.bestScore ?? 80,
        index % 3,
        3 + ((index * 5) % 46),
        track.language,
      ),
    );
  });

  const requests: CertificateRequest[] = [
    {
      id: "req-pending",
      userId: "u-pending",
      courseId: CANONICAL_COURSE_ID,
      language: "en",
      studentName: "Kavindu Fernando",
      courseTitle: COURSE_TITLE,
      progressAtRequest: 100,
      quizScore: 100,
      requestedAt: daysAgo(2, 11),
      status: "pending",
    },
    {
      id: "req-approved",
      userId: "u-approved",
      courseId: CANONICAL_COURSE_ID,
      language: "si",
      studentName: "Ishara Weerasinghe",
      courseTitle: COURSE_TITLE,
      progressAtRequest: 100,
      quizScore: 80,
      requestedAt: daysAgo(14),
      status: "approved",
      decidedAt: daysAgo(12),
      decidedBy: "Rohan Wickramasinghe",
      certificateId: "AI4ALL-2026-0142",
    },
  ];

  const historical: CertificateRequest[] = [
    ["u-s1", "Tharindu Bandara", "AI4ALL-2026-0118", 28],
    ["u-s4", "Sanduni Herath", "AI4ALL-2026-0121", 24],
    ["u-s10", "Dilini Wijesinghe", "AI4ALL-2026-0127", 19],
  ].map(([userId, studentName, certificateId, ago], i) => ({
    id: `req-hist-${i + 1}`,
    userId: String(userId),
    courseId: CANONICAL_COURSE_ID,
    language: "en" as Language,
    studentName: String(studentName),
    courseTitle: COURSE_TITLE,
    progressAtRequest: 100,
    quizScore: 80,
    requestedAt: daysAgo(Number(ago) + 2),
    status: "approved" as const,
    decidedAt: daysAgo(Number(ago)),
    decidedBy: "Rohan Wickramasinghe",
    certificateId: String(certificateId),
  }));

  const certificates: Certificate[] = [
    {
      id: "AI4ALL-2026-0142",
      requestId: "req-approved",
      userId: "u-approved",
      studentName: "Ishara Weerasinghe",
      courseTitle: COURSE_TITLE,
      language: "si",
      completionDate: daysAgo(15),
      issuedAt: daysAgo(12),
      quizScore: 80,
    },
    ...historical.map((r, i) => ({
      id: String(r.certificateId),
      requestId: r.id,
      userId: r.userId,
      studentName: r.studentName,
      courseTitle: COURSE_TITLE,
      language: "en" as Language,
      completionDate: daysAgo(32 - i * 3),
      issuedAt: daysAgo(30 - i * 3),
      quizScore: 80,
    })),
  ];

  const batches: Batch[] = [
    {
      id: "b1",
      name: "Cohort 12 · AI Foundations",
      instructorId: "u-instructor",
      startDate: daysAgo(35, 8),
      studentCount: 8,
      status: "active",
    },
    {
      id: "b2",
      name: "Cohort 13 · AI Foundations",
      instructorId: "u-instructor",
      startDate: daysAgo(18, 8),
      studentCount: 7,
      status: "active",
    },
    {
      id: "b3",
      name: "Cohort 14 · Applied Learning",
      instructorId: "u-instructor-2",
      startDate: daysAgo(60, 8),
      studentCount: 5,
      status: "completed",
    },
  ];

  const notifications: Notification[] = [
    {
      id: "n-welcome",
      userId: "u-student",
      title: "Welcome to Ai4All",
      body: "Your learning space is ready. Continue AI Fundamentals where you stopped.",
      kind: "welcome",
      read: false,
      createdAt: daysAgo(12),
      href: "/learn/ai-fundamentals",
    },
    {
      id: "n-student-progress",
      userId: "u-student",
      title: "Lesson completed",
      body: "You completed “What is Artificial Intelligence?”. Keep going.",
      kind: "completion",
      read: true,
      createdAt: daysAgo(2),
      href: "/learn/ai-fundamentals",
    },
    {
      id: "n-pending-request",
      userId: "u-pending",
      title: "Certificate request received",
      body: "Your request for the AI Fundamentals certificate is with the administrator.",
      kind: "request",
      read: false,
      createdAt: daysAgo(2, 11),
      href: "/certificates",
    },
    {
      id: "n-approved",
      userId: "u-approved",
      title: "Your certificate is approved",
      body: "Download your AI Fundamentals certificate from My Certificates.",
      kind: "approved",
      read: false,
      createdAt: daysAgo(12),
      href: "/certificates",
    },
  ];

  const activity: Activity[] = [
    {
      id: "a1",
      userId: "u-pending",
      actorName: "Kavindu Fernando",
      kind: "certificate",
      text: "Requested a certificate for AI Fundamentals",
      at: daysAgo(2, 11),
    },
    {
      id: "a2",
      userId: "u-eligible",
      actorName: "Nethmi Rajapaksa",
      kind: "quiz",
      text: "Passed the AI Fundamentals assessment with 80%",
      at: daysAgo(5, 14),
    },
    {
      id: "a3",
      userId: "u-approved",
      actorName: "Ishara Weerasinghe",
      kind: "certificate",
      text: "Certificate AI4ALL-2026-0142 approved",
      at: daysAgo(12, 10),
    },
    {
      id: "a4",
      userId: "u-learner",
      actorName: "Dinuka Jayasuriya",
      kind: "lesson",
      text: "Completed “Introduction to Machine Learning”",
      at: daysAgo(3, 16),
    },
    {
      id: "a5",
      userId: "u-admin",
      actorName: "Rohan Wickramasinghe",
      kind: "admin",
      text: "Reviewed pending certificate requests",
      at: daysAgo(1, 9),
    },
  ];

  return {
    version: 1,
    seededAt: new Date().toISOString(),
    users,
    progress,
    attempts,
    requests: [...requests, ...historical],
    certificates,
    notifications,
    activity,
    batches,
  };
}
