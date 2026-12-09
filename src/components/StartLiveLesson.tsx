import { useState } from "react";
import { useLocation } from "wouter";
import { Icon } from "./Icon";
import { useLearning } from "../lib/learningContext";
import { useI18n } from "../lib/i18n";
import { createClassroom } from "../lib/classroomApi";
import type { Lesson, Profile } from "../lib/types";
import { SelectMenu } from "./SelectMenu";
import { ensureLiveCourseUnit, liveCourseUnit, liveCourseValue, premadeLiveUnits } from "../lib/liveCourse";

const isImported = (lesson: Lesson) => /^ai-/.test(lesson.id);
const isScanned = (lesson: Lesson) => /^personal-/.test(lesson.id);
const isMaterializedCourse = (lesson: Lesson) => /^live-course-/.test(lesson.id);

export function StartLiveLesson({ students }: { students: Profile[] }) {
  const { data, profile, refresh, setNotice } = useLearning();
  const { t } = useI18n();
  const [, navigate] = useLocation();
  const imported = data.lessons.filter(isImported);
  const scanned = data.lessons.filter(isScanned);
  const created = data.lessons.filter((item) => item.user_id && !isImported(item) && !isScanned(item) && !isMaterializedCourse(item));
  const premade = data.lessons.filter((item) => !item.user_id);
  const lessonValues = [...imported, ...scanned, ...created].map((item) => item.id)
    .concat(premadeLiveUnits.map(liveCourseValue), premade.map((item) => item.id));
  const [student, setStudent] = useState("");
  const [lesson, setLesson] = useState("");
  const [busy, setBusy] = useState(false);
  const selected = students.some((person) => person.id === student) ? student : (students[0]?.id ?? "");
  const selectedLesson = lessonValues.includes(lesson) ? lesson : (lessonValues[0] ?? "");
  const lessonOptions = [
    ...imported.map((item) => ({ value: item.id, label: t(item.title), group: t("Imported lessons") })),
    ...scanned.map((item) => ({ value: item.id, label: t(item.title), group: t("AI-scanned homework") })),
    ...created.map((item) => ({ value: item.id, label: t(item.title), group: t("Your lessons") })),
    ...premadeLiveUnits.map((unit) => ({ value: liveCourseValue(unit), label: `${unit.level} · ${t(unit.title)}`, group: t("Premade course") })),
    ...premade.map((item) => ({ value: item.id, label: t(item.title), group: t("Lesson library") })),
  ];

  async function start(event: React.FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setBusy(true);
    try {
      const courseUnit = liveCourseUnit(selectedLesson);
      const lessonId = courseUnit ? await ensureLiveCourseUnit(profile.id, courseUnit) : selectedLesson;
      if (courseUnit) await refresh();
      const room = await createClassroom(selected, lessonId);
      navigate(`/classroom/${room.id}`);
    } catch (cause) {
      setNotice(t(cause instanceof Error ? cause.message : "Could not create classroom."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="tutor-library-card live-session-tile">
      <h1>{t("Start live session")}</h1>
      <p>{t("Choose a learner, then teach imported work, scanned homework, or a premade lesson.")}</p>
      {students.length > 0 && <form className="form tutor-library-form" onSubmit={(event) => void start(event)}>
        <SelectMenu label={t("Student")} value={selected} onChange={setStudent} placeholder={t("No learners available")}
          options={students.map((person) => ({ value: person.id, label: person.full_name || person.email }))} />
        <SelectMenu label={t("Lesson")} value={selectedLesson} onChange={setLesson} placeholder={t("No lessons available")} options={lessonOptions} />
        <button disabled={busy || !selected || !selectedLesson}>{t(busy ? "Saving…" : "Start live session")}<Icon name="play" size={16} /></button>
      </form>}
      {!students.length && <p className="tutor-library-note">{t("Share a class code to welcome your first student.")}</p>}
    </section>
  );
}
