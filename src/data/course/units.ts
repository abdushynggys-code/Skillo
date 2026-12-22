import { moduleGuides } from "./moduleGuides";
import { getWorkshop, workshopQuestion } from "./workshops";
import { variedPractice } from "./variedPractice";
import { transferTasks } from "./transferTasks";
import { balancedAssessment, quickPractice } from "./quickPractice";
import type { CourseInterest, CourseLevel, CourseQuestion, CourseUnit } from "../../lib/course/types";
import { buildQuestionBank, shuffled } from "./questionBank";
import { asTypedBlank } from "./openGrammarSeeds";
import { contextQuestion, contextSource, interestContext } from "./interestContexts";
import { focusedPractice, weakestPlacementSkill } from "./personalFocus";
import { assessmentQuestionCount, courseLevels, levelNumber, moduleTopics, questionCount } from "../../lib/course/levels";
import type { CourseSkill, PlacementResult } from "../../lib/course/types";
const kinds = ["story", "grammar", "practice", "listening", "writing", "review", "checkpoint"] as const;
const titles = [
  "Read and discover",
  "Notice the pattern",
  "Build a sentence",
  "Listen and understand",
  "Use your own words",
  "Remember and review",
  "Module checkpoint",
];
const applications: Record<CourseInterest, string> = {
  everyday: "Use a situation from everyday life.",
  travel: "Use a travel situation as your example.",
  school: "Use a situation from school or study.",
  stories: "Use characters and events from a story you know.",
};
const unitCache = new Map<string, CourseUnit[]>();
export function buildCourseUnits(level: CourseLevel, interest: CourseInterest, seed = "course", focusSkill?: CourseSkill): CourseUnit[] {
  const key = `${level}-${interest}-${seed}-${focusSkill ?? "balanced"}`;
  const cached = unitCache.get(key);
  if (cached) return cached;
  const bank = buildQuestionBank(level);
  const number = levelNumber(level);
  const units: CourseUnit[] = moduleTopics[number - 1].map((title, index) => {
    const prefix = `${level}-${interest}-unit${index + 1}`;
    const guide = moduleGuides[level][index];
    const workshop = getWorkshop(level, index + 1);
    const writingTask = transferTasks[level]?.[index];
    const context = interestContext(interest, index, `${seed}-${level}`);
    const pool = bank
      .filter((q) => Math.floor(Number(q.id.match(/\d+$/)?.[0]) / 25) === index)
      .map((q) => ({ ...q, id: `${prefix}-${q.id.split("-bank-")[1]}` }));
    return {
      id: prefix,
      title,
      description: `${workshop?.goal ?? "Real situations. Useful language. Practice that connects."} Your setting: ${context.name}.`,
      level,
      lessons: kinds.map((kind, day) => {
        const assessment = kind === "checkpoint";
        const stretch = day === 2 && index % 2 === 1;
        const count = assessment ? assessmentQuestionCount(level) : questionCount(level);
        const ordered = shuffled(pool, `${seed}-${prefix}-${day}`);
        const focus = day === 0 ? "reading" : day === 1 || day === 2 ? "grammar" : day === 3 ? "listening" : null;
        const selected = assessment
          ? balancedAssessment(ordered, count)
          : focus
            ? [...ordered.filter((q) => q.skill === focus).slice(0, Math.ceil(count / 3)), ...ordered.filter((q) => q.skill !== focus)]
            : day === 5 && focusSkill ? focusedPractice(ordered, focusSkill, count) : ordered;
        const questions: CourseQuestion[] =
          day === 4
            ? []
            : (assessment ? selected : variedPractice(selected)).slice(0, count).map((original, i) => {
                const q = assessment || (stretch && i >= 20) ? original : quickPractice(original);
                if (assessment && q.skill === "grammar") return asTypedBlank(q);
                if (day !== 2 || q.skill !== "grammar" || i >= (stretch ? 6 : 3)) return q;
                if (i !== 1 && !q.open_ended) return asTypedBlank(q);
                const sentence = (q.prompt.split('reads: "')[1]?.slice(0, -1) ?? q.prompt).replace("___", q.answer);
                return {
                  ...q,
                  type: "order",
                  prompt: "Build a correct sentence.",
                  answer: sentence,
                  options: shuffled(sentence.split(" "), seed + q.id),
                };
              });

        if (workshop && (kind === "story" || kind === "listening")) {
          const skill = kind === "story" ? "reading" : "listening";
          questions[0] = workshopQuestion(workshop, level, prefix, skill);
        }
        if (kind === "story") questions[workshop ? 1 : 0] = contextQuestion(context, level, prefix);
        return {
          id: `${prefix}-day${day + 1}`,
          title: (kind === "story" && workshop?.title) || (kind === "writing" && writingTask?.[0]) || (stretch ? "Stretch your skills" : titles[day]),
          kind,
          difficulty: assessment ? "assessment" : stretch ? "stretch" : "quick",
          description: assessment
            ? "Longer texts, recall without choices. Reach 80% to unlock the next module."
            : day === 4
              ? "A small writing task. Use the language in your own life."
              : stretch
                ? "Put your skills to work. A little more challenge, with feedback."
                : "30 quick questions, in three small rounds. One useful idea at a time.",
          questions,
          ...(day === 0 || day === 1
            ? {
                text: day === 0
                  ? `${workshop?.brief ?? guide[0]}\n\nYour setting: ${context.name}\n${context.reading}`
                  : `${title}\n\n${guide[1]}\n\nRead the pattern, then try it in your own words.`,
                source_url: day === 0 ? contextSource(context) : "https://learnenglish.britishcouncil.org/free-resources/grammar",
              }
            : {}),
          ...(day === 4
            ? {
                writing_prompt: writingTask?.[1] ?? `${guide[2]} ${applications[interest]} ${number <= 2 ? "Write 2–3 short sentences." : "Write 3–4 connected sentences. Give one clear reason or example."} You can use ${context.name.toLowerCase()} as an example, or choose something meaningful to you.`,
                speaking_prompt: "Read your answer aloud. Then explain the same idea without looking.",
              }
            : {}),
        };
      }),
    };
  });
  unitCache.set(key, units);
  return units;
}
export function buildLearningPath(level: CourseLevel, interest: CourseInterest, seed = "course", focusSkill?: CourseSkill) {
  return courseLevels.slice(courseLevels.indexOf(level)).flatMap((next) => buildCourseUnits(next, interest, seed, focusSkill));
}
export function buildPersonalLearningPath(placement: PlacementResult) {
  return buildLearningPath(placement.level, placement.settings.interest, placement.id, weakestPlacementSkill(placement));
}
export function courseQuestionBank(units: CourseUnit[]) {
  return [
    ...new Map(units.flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.questions)).map((question) => [question.id, question])).values(),
  ];
}
