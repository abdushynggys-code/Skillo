import { useState } from 'react';
import { useSearch } from 'wouter';
import { speakingScenes } from '../../supabase/functions/_shared/speaking';
import { PageHeading } from '../components/PageHeading';
import { SpeakingPractice } from '../components/speaking/SpeakingPractice';
import { useI18n } from '../lib/i18n';
import '../styles/speaking.css';

export function SpeakingPage() {
  const { t } = useI18n();
  const requested = new URLSearchParams(useSearch()).get('scene');
  const [selected, setSelected] = useState<string | null>(requested);
  const scene = speakingScenes.find((item) => item.id === selected);
  return <div className="speaking-page">
    {scene && <button className="text-button" onClick={() => setSelected(null)}>{t('All speaking scenes')}</button>}
    <PageHeading title={scene ? scene.title : t('Speaking practice')} description={scene ? scene.level + ' · ' + scene.role : t('Choose a scene and practise a three-turn conversation in English.')} />
    {scene ? <SpeakingPractice key={scene.id} scene={scene} onExit={() => setSelected(null)} /> :
      <div className="speaking-scenes">{speakingScenes.map((option) => <button className="speaking-scene" key={option.id} onClick={() => setSelected(option.id)}>
        <small>{option.level} · {option.role}</small><strong>{option.title}</strong><span>{option.goal}</span>
      </button>)}</div>}
  </div>;
}
