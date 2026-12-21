import type { CourseQuestion } from "../../lib/course/types";

// A new character or price can produce a different bank ID for the same reading
// task. Show each distinct prompt before returning to any of its variants.
export function variedPractice(ordered: CourseQuestion[]) {
  const used = new Set<string>();
  const first: CourseQuestion[] = [];
  const repeats: CourseQuestion[] = [];
  for (const question of ordered) {
    const prompt = question.prompt.replace(/^[^:]+: /, "").replace(/\d+/g, "#");
    const key = `${question.skill}:${question.target_word ?? prompt}`;
    if (used.has(key)) repeats.push(question);
    else {
      used.add(key);
      first.push(question);
    }
  }
  return [...first, ...repeats];
}
