export type SubjectId = "spanish" | "german" | "russian" | "arabic" | "cursive" | "javascript" | "cpp" | "csharp";

export interface Exercise {
  kind: "choice" | "input" | "order" | "trace";
  prompt: string;
  answer: string;
  explanation: string;
  options?: string[];
  alternatives?: string[];
  code?: string;
  audio?: string;
}

export interface SubjectLesson {
  id: string;
  module: string;
  title: string;
  intro: string;
  example?: string;
  experiment?: { code: string; values: string[]; output: (value: string) => string };
  exercises: Exercise[];
}

export interface SubjectProgress {
  subject: SubjectId;
  lesson_id: string;
  score: number;
  total: number;
  completed_at: string;
}
