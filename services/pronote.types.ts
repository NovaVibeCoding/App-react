export type Grade = {
  date: string | null;
  subjectId: string;
  subjectLabel: string;
  value: number | null;
  outOf: number | null;
  coefficient?: number | null;
  comment?: string | null;
};

export type Period = { name: string; grades: Grade[] };
export type NotesPayload = { periods: Period[] };

export type LessonContent = { title?: string | null; description?: string | null };

export type Lesson = {
  date: string;
  start: string;
  end: string;
  subjectId: string;
  subjectLabel: string;
  room: string | null;
  canceled: boolean;
  content?: LessonContent;
};

export type LessonsPayload = { lessons: Lesson[] };

export type Homework = {
  id: string;
  given: string | null;
  due: string | null;
  subjectId: string;
  subjectLabel: string;
  title: string | null;
  description: string | null;
  done: boolean;
};

export type HomeworkPayload = { homework: Homework[] };

export type Meta = {
  school_url: string;
  range_past: { start: string; end: string };
  range_next7: { start: string; end: string };
  status: Record<
    "notes" | "lessons" | "lessons_next7" | "homework_next7",
    "ok" | "error" | "timeout"
  >;
  errors?: Record<string, string>;
  timing: Record<string, number>;
  include_content?: boolean;
};

export type FetchResponse = {
  notes: NotesPayload;
  lessons: LessonsPayload;
  lessons_next7: LessonsPayload;
  homework_next7: HomeworkPayload;
  meta: Meta;
};

export type FetchPayload = {
  username: string;
  password: string;
  days?: number;
  start?: string;
  end?: string;
};

export type LoginResponse = {
  session_id: string;
  expires_at?: string;
};

export type FetchWithSessionPayload = {
  session_id: string;
  days?: number;
  start?: string;
  end?: string;
  username?: string;
  password?: string;
};

export type CachedPayload = FetchResponse & {
  cachedAt: string;
};
