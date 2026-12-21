import type { CourseQuestion } from "./types";
import { normalizeAnswer } from "../quiz";
// One normaliser for every grader: curly apostrophes, extra spaces and final punctuation are ignored.
export { normalizeAnswer };
export function gradeCourseAnswer(question: CourseQuestion, response: string, assisted: boolean, graded: boolean) {
  const matched = normalizeAnswer(response) === normalizeAnswer(question.answer);
  return {
    correct: graded ? matched && (!assisted || !!question.audio) : matched,
    independent: matched && !assisted,
    transcript: !!question.audio && assisted,
  };
}
