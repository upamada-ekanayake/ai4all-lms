export type Role = "student" | "instructor" | "admin";
export type Language = "en" | "si" | "ta";
export type RequestStatus = "pending" | "approved" | "rejected";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  language: Language;
  batchId?: string;
  status: "active" | "inactive";
  joinedAt: string;
  title?: string;
}

export type CoverageInterval = [number, number];

export interface LessonProgress {
  watched: number; // verified unique coverage percentage, 0-100
  completed: boolean;
  completedAt?: string;
  /** Merged playback coverage intervals, in percent of the video. */
  coverage?: CoverageInterval[];
  /** Server time of the last accepted coverage report, used for rate checks. */
  lastProgressAt?: string;
}

export interface TrackProgress {
  userId: string;
  courseId: string;
  language: Language;
  lessons: Record<string, LessonProgress>;
  quizPassed: boolean;
  bestScore: number | null;
  lastLessonId: string | null;
  lastActiveAt: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  courseId: string;
  language: Language;
  answers: Record<string, number>;
  score: number;
  passed: boolean;
  startedAt: string;
  submittedAt: string | null;
  active: boolean;
  warnings: number;
  aiBlockedAttempts: number;
  lastWarningAt?: string;
}

export interface CertificateRequest {
  id: string;
  userId: string;
  courseId: string;
  language: Language;
  studentName: string;
  courseTitle: string;
  progressAtRequest: number;
  quizScore: number;
  requestedAt: string;
  status: RequestStatus;
  decidedAt?: string;
  decidedBy?: string;
  rejectionReason?: string;
  certificateId?: string;
}

export interface Certificate {
  id: string;
  requestId: string;
  userId: string;
  studentName: string;
  courseTitle: string;
  language: Language;
  completionDate: string;
  issuedAt: string;
  quizScore: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  kind: "welcome" | "completion" | "request" | "approved" | "rejected" | "system";
  read: boolean;
  createdAt: string;
  href?: string;
}

export interface Activity {
  id: string;
  userId: string;
  actorName: string;
  text: string;
  at: string;
  kind: "lesson" | "quiz" | "certificate" | "login" | "admin";
}

export interface Batch {
  id: string;
  name: string;
  instructorId: string;
  startDate: string;
  studentCount: number;
  status: "active" | "completed" | "upcoming";
}

export interface Course {
  id: string;
  title: string;
  tagline: string;
  description: string;
  difficulty: "Beginner" | "Intermediate";
  hours: number;
  instructor: string;
  languages: Language[];
  canonicalId: string;
  accent: "navy" | "teal";
  topics: string[];
}

export interface DB {
  version: number;
  seededAt: string;
  users: User[];
  progress: TrackProgress[];
  attempts: QuizAttempt[];
  requests: CertificateRequest[];
  certificates: Certificate[];
  notifications: Notification[];
  activity: Activity[];
  batches: Batch[];
}
