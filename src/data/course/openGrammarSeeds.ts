import type { CourseLevel, CourseQuestion } from "../../lib/course/types";

// Grammar seeds (index in bankGrammar) where more than one word fits the gap,
// e.g. "The item is ___ the table" (on / under / near). Typing them would mark
// correct answers wrong, so they always keep answer choices.
export const openGrammarSeeds: Record<CourseLevel, readonly number[]> = {
  A1: [0, 3, 6, 8, 9],
  A2: [0, 2, 3, 4, 7, 8, 9],
  B1: [0, 2, 3, 4, 5, 8, 9],
  B2: [0, 2, 3, 5, 7, 8, 9],
  C1: [0, 1, 4, 5, 8, 9],
  C2: [2, 5, 6, 7, 8],
};

// Turn a grammar question into a typed gap only when exactly one answer fits.
export function asTypedBlank(question: CourseQuestion): CourseQuestion {
  if (question.open_ended) return question;
  return { ...question, type: "blank", options: [] };
}
