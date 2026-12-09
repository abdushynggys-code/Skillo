export type LessonCue = "correct" | "review" | "complete" | "milestone";
export const lessonSoundEvent = "englishboost:lesson-sound";
export function lessonSound(cue: LessonCue) {
  window.dispatchEvent(new CustomEvent(lessonSoundEvent, { detail: cue }));
}
