import { useState } from "react";
import { Link } from "wouter";
import type { Workshop } from "../../data/course/workshops/types";
import { workshopQuestion } from "../../data/course/workshops";
import type { CourseLevel } from "../../lib/course/types";
import { useI18n } from "../../lib/i18n";
import { CourseQuestionCard } from "./CourseQuestionCard";

const speakingScenes: Partial<Record<CourseLevel, string>> = {
  B1: "rail", B2: "deadline", C1: "evidence", C2: "mediation",
};

export function WorkshopPractice({ workshop, level, moduleNumber }: { workshop: Workshop; level: CourseLevel; moduleNumber: number }) {
  const { t } = useI18n();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const skill = step === 0 ? "reading" : "listening";
  const question = workshopQuestion(workshop, level, `${level}-workshop-${moduleNumber}`, skill);
  return (
    <div className="stack course-lesson-page">
      <Link className="back-link" href={`/materials/${level}/${moduleNumber}`}>{t("Material library")}</Link>
      <header className="page-heading"><div>
        <p className="eyebrow">{level} · {t("Extra practice")}</p>
        <h1 lang="en">{workshop.title}</h1><p lang="en">{workshop.goal}</p>
      </div></header>
      {step < 2 ? (
        <section className="card course-session-card">
          <div className="course-assessment-progress">
            <span>{step + 1} / 3</span><progress aria-label={t("Lesson progress")} value={step} max={3} />
          </div>
          <CourseQuestionCard key={question.id} question={question} onAnswer={() => setStep(step + 1)} />
        </section>
      ) : (
        <section className="card stack">
          <h2>{t("Use your own words")}</h2>
          <details><summary>{t("Review the situation")}</summary>
            <p className="course-passage" lang="en">{workshop.brief}</p>
            <p className="course-passage" lang="en">{workshop.recording}</p>
          </details>
          <label className="field"><span lang="en">{workshop.task}</span>
            <textarea lang="en" rows={5} maxLength={5000} value={draft} onChange={(event) => setDraft(event.target.value)} />
          </label>
          {reviewing ? <>
            <h3>{t("Sample response")}</h3>
            <p className="course-passage" lang="en">{workshop.model}</p>
            <fieldset className="stack"><legend>{t("Check your response")}</legend>
              {workshop.criteria.map((criterion) => <label key={criterion} className="course-confirm"><input type="checkbox" /><span lang="en">{criterion}</span></label>)}
            </fieldset>
            <div className="button-row">
              <Link className="button" href="/course">{t("Back to my path")}</Link>
              <Link className="button secondary" href={`/speaking?scene=${speakingScenes[level]}`}>{t("Speaking practice")}</Link>
            </div>
          </> : <button disabled={!draft.trim()} onClick={() => setReviewing(true)}>{t("Compare your response")}</button>}
        </section>
      )}
    </div>
  );
}
