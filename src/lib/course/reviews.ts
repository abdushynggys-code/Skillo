import { buildQuestionBank } from '../../data/course/questionBank';
﻿import type { CourseUnit, ReviewCard } from './types';
import { courseQuestionBank } from '../../data/course/units';

export function dueQuestions(units: CourseUnit[], reviews: ReviewCard[], now = new Date()) {
  const questions = new Map([...courseQuestionBank(units),...buildQuestionBank('C2')].map((question) => [question.id, question]));
  // A saved review may refer to an older selection from the same module bank.
  const moduleLevels = new Map(units.map((unit) => [unit.id, unit.level]));
  function findReview(itemId: string) {
    const current = questions.get(itemId);
    if (current) return current;
    const match = /^(.+-unit[1-4])-([gvlr]\d+)$/.exec(itemId);
    const level = match && moduleLevels.get(match[1]);
    if (!level || !match) return;
    const original = buildQuestionBank(level).find((item) => item.id === `${level}-bank-${match[2]}`);
    return original && { ...original, id: itemId };
  }
  return reviews.filter((card) => new Date(card.due_at).getTime() <= now.getTime())
    .sort((first, second) => second.lapses - first.lapses || first.due_at.localeCompare(second.due_at))
    .flatMap((card) => { const question = findReview(card.item_id); return question ? [question] : []; })
    .slice(0, 8);
}
