import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../lib/i18n';

const formats = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4', 'audio/wav'];
const maxBytes = 1_500_000;
type Phase = 'idle' | 'permission' | 'recording' | 'stopping';

export function RecordedAnswer({ busy, onSend }: { busy: boolean; onSend: (clip: Blob) => void }) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<Phase>('idle');
  const [clip, setClip] = useState<Blob>();
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const active = useRef(false);
  const recorder = useRef<MediaRecorder>();
  const timer = useRef<number>();
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      window.clearTimeout(timer.current);
      if (recorder.current?.state === 'recording') recorder.current.stop();
      recorder.current?.stream.getTracks().forEach((track) => track.stop());
    };
  }, []);
  useEffect(() => {
    if (!clip) { setPreview(''); return; }
    const url = URL.createObjectURL(clip);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [clip]);
  const mimeType = typeof MediaRecorder === 'undefined' ? undefined : formats.find((type) => MediaRecorder.isTypeSupported(type));
  const supported = !!mimeType && !!navigator.mediaDevices?.getUserMedia;
  async function start() {
    if (!supported || phase !== 'idle') return;
    setPhase('permission');
    setError('');
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active.current) { stream.getTracks().forEach((track) => track.stop()); return; }
      const device = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 48000 });
      recorder.current = device;
      const chunks: Blob[] = [];
      let failed = false;
      device.ondataavailable = ({ data }) => chunks.push(data);
      device.onerror = () => {
        failed = true;
        device.stream.getTracks().forEach((track) => track.stop());
        if (active.current) { setPhase('idle'); setError('Recording was interrupted. Record again or type your answer.'); }
      };
      device.onstop = () => {
        window.clearTimeout(timer.current);
        device.stream.getTracks().forEach((track) => track.stop());
        if (!active.current) return;
        setPhase('idle');
        if (failed) return;
        const result = new Blob(chunks, { type: device.mimeType });
        if (result.size > 0 && result.size <= maxBytes) setClip(result);
        else setError('Try a shorter recording, or type your answer.');
      };
      device.start();
      setClip(undefined);
      setPhase('recording');
      timer.current = window.setTimeout(() => { if (device.state === 'recording') device.stop(); }, 45000);
    } catch (cause) {
      stream?.getTracks().forEach((track) => track.stop());
      if (!active.current) return;
      setPhase('idle');
      setError(cause instanceof DOMException && cause.name === 'NotAllowedError'
        ? 'Microphone permission was denied. Allow it in browser settings or switch to typing.'
        : 'Microphone unavailable. Check your input device or switch to typing.');
    }
  }
  return <div className="speaking-record">
    <p>{t('Record up to 45 seconds. Choose Send recording to share it with Gemini.')}</p>
    {supported ? <button className="secondary" disabled={busy || phase === 'permission' || phase === 'stopping'} onClick={() => {
      if (phase === 'recording') { setPhase('stopping'); recorder.current?.stop(); } else void start();
    }}>{t(phase === 'permission' ? 'Waiting for microphone…' : phase === 'recording' ? 'Stop recording' : phase === 'stopping' ? 'Finishing…' : clip ? 'Record again' : 'Record answer')}</button>
      : <p role="status">{t('This browser cannot record here. Switch to typing to answer.')}</p>}
    {phase === 'recording' && <small role="status">{t('Recording…')}</small>}
    {preview && <audio src={preview} controls aria-label={t('Your recording')} />}
    {clip && <button disabled={busy || phase !== 'idle'} onClick={() => onSend(clip)}>{t(busy ? 'Listening…' : 'Send recording')}</button>}
    {error && <p role="status">{t(error)}</p>}
  </div>;
}
