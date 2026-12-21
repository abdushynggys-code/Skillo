import { useEffect, useRef, useState } from 'react';
import { loadSpeakingVoice } from '../../lib/speakingApi';
import { Icon } from '../Icon';
import { useI18n } from '../../lib/i18n';

export function VoicePrompt({ text }: { text: string }) {
  const { t } = useI18n();
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const controller = useRef<AbortController>();
  const player = useRef<HTMLAudioElement>(null);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => () => { if (source) URL.revokeObjectURL(source); }, [source]);
  async function listen() {
    if (controller.current) return;
    const current = new AbortController();
    controller.current = current;
    setLoading(true);
    setError('');
    try {
      const url = await loadSpeakingVoice(text, current.signal);
      if (current.signal.aborted) { URL.revokeObjectURL(url); return; }
      setSource(url);
      if (player.current) {
        player.current.src = url;
        await player.current.play().catch(() => { /* Browser may require the native play control. */ });
      }
    } catch (cause) {
      if (!current.signal.aborted) setError(cause instanceof Error ? cause.message : 'Voice unavailable. Read the question.');
    } finally {
      if (!current.signal.aborted) { controller.current = undefined; setLoading(false); }
    }
  }
  return <div className="voice-prompt">
    <p lang="en">{text}</p>
    {!source && <button className="secondary" disabled={loading} onClick={() => void listen()}>
      <Icon name="volume" size={18} />{t(loading ? 'Preparing voice…' : 'Listen to the question')}
    </button>}
    <audio ref={player} controls hidden={!source} aria-label={t('Spoken question')} onError={() => {
      setError('Playback failed. Use the written question or retry the voice.'); setSource('');
    }} />
    {error && <small role="status">{t(error)}</small>}
  </div>;
}
