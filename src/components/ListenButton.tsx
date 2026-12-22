import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import type { AnalysisResult } from '../shared/types';
import { buildSpeechSummaryText, getSpeechLocale } from '../shared/helpers';
import { UI_LABELS } from '../utils/uiLabels';

interface ListenButtonProps {
  result: AnalysisResult;
  className?: string;
}

export function ListenButton({ result, className = '' }: ListenButtonProps) {
  const [supported, setSupported] = useState(false);
  const [playing, setPlaying] = useState(false);
  const labels = UI_LABELS[result.language];

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [result.language, result.documentTitle]);

  function handleToggle() {
    if (!supported) return;
    const synth = window.speechSynthesis;

    if (playing) {
      synth.cancel();
      setPlaying(false);
      return;
    }

    synth.cancel();
    const text = buildSpeechSummaryText(result);
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getSpeechLocale(result.language);
    utterance.rate = 0.96;

    const voices = synth.getVoices();
    const targetPrefix = utterance.lang.split('-')[0] ?? 'en';
    const matchingVoice =
      voices.find((v) => v.lang.toLowerCase() === utterance.lang.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);

    setPlaying(true);
    synth.speak(utterance);
  }

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={playing}
      aria-label={playing ? labels.stopListening : labels.listen}
      className={`tactile-press inline-flex items-center justify-center gap-2 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700 ${
        playing
          ? 'bg-navy-900 text-white border-navy-900'
          : 'bg-white text-navy-900 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
      } ${className}`}
    >
      {playing ? (
        <>
          <span
            className="inline-flex items-end gap-[2.5px] h-3.5 w-3.5 justify-center"
            aria-hidden="true"
          >
            <span className="waveform-bar w-[2.5px] h-full rounded-full bg-emerald-400" />
            <span className="waveform-bar waveform-bar-2 w-[2.5px] h-full rounded-full bg-cyan-300" />
            <span className="waveform-bar waveform-bar-3 w-[2.5px] h-full rounded-full bg-emerald-400" />
          </span>
          <span>{labels.stopListening}</span>
          <Square className="w-2.5 h-2.5 fill-current opacity-80" aria-hidden="true" />
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{labels.listen}</span>
        </>
      )}
    </button>
  );
}
