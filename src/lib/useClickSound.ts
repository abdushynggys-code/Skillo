import { useEffect } from 'react';
import { lessonSoundEvent, type LessonCue } from './lessonSound';

const melody = {
  tap: [390], correct: [523, 659], review: [349, 330],
  complete: [523, 659, 784], milestone: [523, 659, 784, 1047],
};

export function useClickSound(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let audio: AudioContext | undefined;
    const play = (cue: keyof typeof melody) => {
      if (!window.AudioContext) return;
      try {
        audio ??= new AudioContext();
        if (audio.state === 'suspended') void audio.resume().catch(() => {});
        const context = audio;
        const duration = cue === 'tap' ? .045 : .16;
        melody[cue].forEach((frequency, i) => {
          const start = context.currentTime + i * .095;
          const oscillator = context.createOscillator();
          const volume = context.createGain();
          oscillator.frequency.value = frequency;
          volume.gain.setValueAtTime(.0001, start);
          volume.gain.exponentialRampToValueAtTime(.035, start + .008);
          volume.gain.exponentialRampToValueAtTime(.0001, start + duration);
          oscillator.connect(volume).connect(context.destination);
          oscillator.onended = () => { oscillator.disconnect(); volume.disconnect(); };
          oscillator.start(start);
          oscillator.stop(start + duration);
        });
      } catch { /* Audio output is optional. */ }
    };
    const tap = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('button:not(:disabled), a') && !event.target.closest('[data-lesson-feedback]')) play('tap');
    };
    const lesson = (event: Event) => play((event as CustomEvent<LessonCue>).detail);
    window.addEventListener('click', tap);
    window.addEventListener(lessonSoundEvent, lesson);
    return () => {
      window.removeEventListener('click', tap);
      window.removeEventListener(lessonSoundEvent, lesson);
      if (audio) void audio.close().catch(() => {});
    };
  }, [enabled]);
}
