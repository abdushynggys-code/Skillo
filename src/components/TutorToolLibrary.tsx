import { useState } from "react";
import { Link, useLocation } from "wouter";
import { tutorTools } from "../lib/tutorTools";
import type { LearningClass } from "../lib/platform";
import type { Profile } from "../lib/types";
import { useI18n } from "../lib/i18n";
import { Icon } from "./Icon";
import { SelectMenu } from "./SelectMenu";
import { StartLiveLesson } from "./StartLiveLesson";
import { AiScanModal } from "./AiScanModal";

export function TutorToolLibrary({ tool, classes, students }: { tool?: "scan" | "live"; classes: LearningClass[]; students: Profile[] }) {
  const { t } = useI18n();
  const [, navigate] = useLocation();
  const [classId, setClassId] = useState("");
  const [scannerOpen, setScannerOpen] = useState(tool === "scan" && classes.length === 1);
  const selectedClass = classes.some((room) => room.id === classId) ? classId : (classes[0]?.id ?? "");
  const selectedRoom = classes.find((room) => room.id === selectedClass);
  if (!tool) return <nav aria-label={t("Choose a tool")} className="classroom-tool-links">
    {tutorTools.map(item => <Link key={item.href} href={item.href}>
      <Icon name={item.icon} /><span>{t(item.label)}</span>
    </Link>)}
  </nav>;
  if (tool === "live") return <StartLiveLesson students={students} />;
  return (
    <>
        <section className="tutor-library-card ai-scan-tile">
          <h1>{t("Scan homework")}</h1>
          <p>{t("Photograph student work. AI extracts the text, creates the assignment and vocabulary, then recalculates the student course.")}</p>
          <div className="tutor-library-form">
            {classes.length > 0 && <SelectMenu label={t("Class")} value={selectedClass} onChange={setClassId} placeholder={t("Create a class first")}
              options={classes.map((room) => ({ value: room.id, label: room.title }))} />}
            {selectedClass ? <button onClick={() => setScannerOpen(true)}>{t("Open AI scanner")}<Icon name="arrow" size={16} /></button>
              : <Link className="button" href="/classroom">{t("Create a class first")}</Link>}
          </div>
        </section>
      {scannerOpen && selectedRoom && <AiScanModal classId={selectedRoom.id} className={selectedRoom.title} onClose={() => {
        setScannerOpen(false);
        if (classes.length === 1) navigate("/classroom");
      }} />}
    </>
  );
}
