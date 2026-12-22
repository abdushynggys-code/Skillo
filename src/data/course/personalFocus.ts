import { courseLevels } from "../../lib/course/levels";
import type { CourseQuestion, CourseSkill, PlacementResult } from "../../lib/course/types";

const skills: CourseSkill[] = ["grammar", "vocabulary", "reading", "listening"];

export function weakestPlacementSkill(placement: PlacementResult): CourseSkill {
  const rotation = [...placement.id].reduce((value, character) => value * 31 + character.charCodeAt(0) | 0, 0) >>> 0;
  const rotated = [...skills.slice(rotation % skills.length), ...skills.slice(0, rotation % skills.length)];
  const rank = (skill: CourseSkill) => {
    const level = placement.skill_levels?.[skill];
    return level ? courseLevels.indexOf(level) : -1;
  };
  const errors = (skill: CourseSkill) =>
    (placement.answers ?? []).filter((answer) => answer.skill === skill && (!answer.correct || answer.assisted || answer.skipped)).length;
  return rotated.sort((left, right) => rank(left) - rank(right) || errors(right) - errors(left))[0];
}

export function focusedPractice(ordered: CourseQuestion[], skill: CourseSkill, count: number) {
  const focusedCount = Math.min(Math.ceil(count * 0.4), Math.floor(count / 2));
  return [
    ...ordered.filter((question) => question.skill === skill).slice(0, focusedCount),
    ...ordered.filter((question) => question.skill !== skill),
  ];
}
