import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Card } from '../components/Card';
import { PageHeading } from '../components/PageHeading';
import { PhotoCameraCapture } from '../components/PhotoCameraCapture';
import { useLearning } from '../lib/learningContext';
import {
  deleteStudentScan,
  generateStudentScan,
  getStudentScanRemaining,
  listStudentScans,
  saveStudentScan,
  type StudentScan,
} from '../lib/studentScanApi';
import '../styles/student-scan.css';

const MAX_PHOTOS = 6;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function scanDate(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

function ScanResult({ scan }: { scan: StudentScan }) {
  return (
    <section className="student-scan-result" aria-label="Scan study guide">
      <div className="student-scan-result-heading">
        <div>
          <span className="student-scan-kicker">Your study guide</span>
          <h2>{scan.title}</h2>
        </div>
        {scan.created_at && <time dateTime={scan.created_at}>{scanDate(scan.created_at)}</time>}
      </div>
      <p className="student-scan-summary">{scan.summary}</p>

      <div className="student-scan-result-grid">
        <div>
          <h3>Practice it yourself</h3>
          <ol className="student-scan-questions">
            {scan.questions.map((item, index) => (
              <li key={`${item.question}-${index}`}>
                <p>{item.question}</p>
                <details><summary>Show hint</summary><p>{item.hint}</p></details>
                <details><summary>Check answer</summary><p>{item.answer}</p></details>
              </li>
            ))}
          </ol>
        </div>
        {scan.vocabulary.length > 0 && (
          <div>
            <h3>Useful words</h3>
            <dl className="student-scan-words">
              {scan.vocabulary.map((item, index) => (
                <div key={`${item.word}-${index}`}>
                  <dt>{item.word}</dt>
                  <dd>{item.meaning}<small>{item.example}</small></dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
      {scan.extracted_text && (
        <details className="student-scan-source">
          <summary>Text found in the photos</summary>
          <p>{scan.extracted_text}</p>
        </details>
      )}
    </section>
  );
}

export function StudentScanPage() {
  const { demo, profile, session } = useLearning();
  const canScan = Boolean(session && profile?.role === 'student' && profile.approved && !demo);
  const [files, setFiles] = useState<File[]>([]);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [history, setHistory] = useState<StudentScan[]>([]);
  const [selected, setSelected] = useState<StudentScan | null>(null);
  const [error, setError] = useState('');
  const [saveWarning, setSaveWarning] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!canScan) return;
    let active = true;
    void getStudentScanRemaining().then((value) => { if (active) setRemaining(value); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load the scanner.'); });
    void listStudentScans().then((scans) => { if (active) setHistory(scans); })
      .catch((cause: unknown) => { if (active) setHistoryError(cause instanceof Error ? cause.message : 'Could not load earlier scans.'); });
    return () => { active = false; };
  }, [canScan]);

  function addPhotos(photos: File[]) {
    if (!photos.length) return;
    if (files.length + photos.length > MAX_PHOTOS) {
      setError(`Choose no more than ${MAX_PHOTOS} photos per scan.`);
      return;
    }
    const invalid = photos.find((file) => !ACCEPTED_TYPES.includes(file.type) || file.size > 20_000_000);
    if (invalid) {
      setError('Use JPG, PNG, or WebP photos smaller than 20 MB each.');
      return;
    }
    setFiles((current) => [...current, ...photos]);
    setError('');
  }

  function choosePhotos(event: ChangeEvent<HTMLInputElement>) {
    addPhotos(Array.from(event.target.files ?? []));
    event.target.value = '';
  }

  async function scanPhotos() {
    if (!canScan || busy || files.length === 0 || remaining === 0) return;
    setBusy(true);
    setCameraOpen(false);
    setError('');
    setSaveWarning('');
    try {
      const result = await generateStudentScan(files);
      setRemaining(result.remaining);
      setSelected(result.scan);
      setFiles([]);
      try {
        const saved = await saveStudentScan(result.scan);
        setSelected(saved);
        setHistory((current) => [saved, ...current].slice(0, 20));
        setHistoryError('');
      } catch (cause) {
        setSaveWarning(cause instanceof Error ? cause.message : 'Your scan could not be saved.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not scan these photos.');
      void getStudentScanRemaining().then(setRemaining).catch(() => undefined);
    } finally {
      setBusy(false);
    }
  }

  async function removeScan(scan: StudentScan) {
    if (!scan.id || deletingId) return;
    setDeletingId(scan.id);
    setHistoryError('');
    try {
      await deleteStudentScan(scan.id);
      setHistory((current) => current.filter((item) => item.id !== scan.id));
      if (selected?.id === scan.id) setSelected(null);
    } catch (cause) {
      setHistoryError(cause instanceof Error ? cause.message : 'Could not delete this scan.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="student-scan-page">
      <PageHeading eyebrow="STUDY FROM YOUR PHOTOS" title="Scan my work"
        description="Take photos of your own homework or notes. Get a short explanation, practice questions, and useful words." />

      <div className="student-scan-layout">
        <Card title="Add study photos" className="student-scan-input">
          <p className="student-scan-intro">Photograph a page in good light with all the text visible. You can add up to six photos.</p>
          {!canScan && <p className="student-scan-notice" role="status">Sign in with an approved student account to scan your work.</p>}
          <div className="student-scan-actions">
            <button type="button" className="secondary" onClick={() => setCameraOpen(true)} disabled={!canScan || busy || cameraOpen || files.length >= MAX_PHOTOS}>
              Open camera
            </button>
            <label className="student-scan-upload">
              Choose photos
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={choosePhotos}
                disabled={!canScan || busy || files.length >= MAX_PHOTOS} />
            </label>
          </div>
          {cameraOpen && (
            <PhotoCameraCapture count={files.length} onCapture={(file) => addPhotos([file])}
              onClose={() => setCameraOpen(false)} />
          )}
          {files.length > 0 && (
            <div className="student-scan-files">
              <h3>Selected photos ({files.length}/{MAX_PHOTOS})</h3>
              <ul>
                {files.map((file, index) => (
                  <li key={`${file.name}-${index}`}>
                    <span>{file.name}</span>
                    <button type="button" className="secondary" disabled={busy} aria-label={`Remove ${file.name}`}
                      onClick={() => setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {error && <p className="student-scan-error" role="alert">{error}</p>}
          <button type="button" className="student-scan-submit" disabled={!canScan || busy || files.length === 0 || remaining === 0}
            onClick={() => void scanPhotos()}>{busy ? 'Reading your photos…' : 'Create my study guide'}</button>
          <p className="student-scan-privacy">{remaining === null ? 'Up to 10 scans per day' : `${remaining} scans left today`}. Each attempt counts, including unreadable photos. Allowance resets at 00:00 UTC. Photos are processed by AI; only your study guide is saved.</p>
        </Card>

        <Card title="My recent scans" className="student-scan-history">
          {historyError && <p className="student-scan-error" role="alert">{historyError}</p>}
          {!canScan ? <p>Sign in to see your scans.</p> : history.length === 0 ? <p>Your saved study guides will appear here.</p> : (
            <ul>
              {history.map((scan) => (
                <li key={scan.id}>
                  <button type="button" className={selected?.id === scan.id ? 'student-scan-history-select active' : 'student-scan-history-select'}
                    onClick={() => { setSelected(scan); setSaveWarning(''); }}>
                    <strong>{scan.title}</strong><small>{scanDate(scan.created_at)}</small>
                  </button>
                  <button type="button" className="student-scan-delete" disabled={deletingId === scan.id}
                    onClick={() => void removeScan(scan)} aria-label={`Delete ${scan.title}`}>
                    {deletingId === scan.id ? 'Deleting…' : 'Delete'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {saveWarning && <p className="student-scan-error" role="alert">{saveWarning}</p>}
      {selected && <ScanResult scan={selected} />}
    </div>
  );
}
