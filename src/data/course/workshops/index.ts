import type { CourseLevel, CourseQuestion } from "../../../lib/course/types";
import { shuffled } from "../questionBank";
import { b1Workshops } from "./b1";
import { b2Workshops } from "./b2";
import { c1Workshops } from "./c1";
import { c2Workshops } from "./c2";
import type { Workshop } from "./types";

const workshops: Partial<Record<CourseLevel, Workshop[]>> = {
  B1: b1Workshops, B2: b2Workshops, C1: c1Workshops, C2: c2Workshops,
};

export function getWorkshop(level: CourseLevel, moduleNumber: number) {
  return workshops[level]?.[moduleNumber - 1];
}

export function workshopQuestion(workshop: Workshop, level: CourseLevel, prefix: string, skill: "reading" | "listening"): CourseQuestion {
  const check = workshop[skill];
  const id = `${prefix}-workshop-${skill}`;
  return {
    id, level, skill, quick: true,
    prompt: check.prompt,
    options: shuffled([check.answer, ...check.alternatives], id),
    answer: check.answer, explanation: check.explanation,
    ...(skill === "reading" ? { passage: workshop.brief } : { audio: workshop.recording }),
  };
}
