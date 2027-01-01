import { useEffect, useState } from 'react';
import { Flashlight, Play, Square, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../../lib/audio';
import { encodeMorse } from '../../lib/ciphers';

interface Props {
  text: string;
  soundEnabled: boolean;
  frequency?: number;
  defaultSpeed?: number;
  defaultWpm?: number;
}

const SPEEDS = [0.5, 0.75, 1, 1.25];

export function MorsePlayer({
  text,
  soundEnabled,
  frequency = 700,
  defaultSpeed = 1,
  defaultWpm = 10,
}: Props) {
  const morseCode = encodeMorse(text);
  const [speed, setSpeed] = useState(defaultSpeed);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isLightOn, setIsLightOn] = useState(false);
  const [localSound, setLocalSound] = useState(soundEnabled);

  useEffect(() => {
    setLocalSound(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      soundEngine.stopAll();
    };
  }, []);

  useEffect(() => {
    soundEngine.stopAll();
    setIsPlaying(false);
    setActiveIndex(-1);
    setIsLightOn(false);
  }, [text]);

  const baseUnitMs = Math.round(1200 / defaultWpm);
  const effectiveUnitMs = Math.round(baseUnitMs / speed);

  const handlePlay = () => {
    if (isPlaying) {
      soundEngine.stopAll();
      setIsPlaying(false);
      setActiveIndex(-1);
      setIsLightOn(false);
      return;
    }

    setIsPlaying(true);
    soundEngine.playMorseSymbolSequence(
      morseCode,
      effectiveUnitMs,
      frequency,
      localSound,
      (idx, on) => {
        setActiveIndex(idx);
        setIsLightOn(on);
      },
      () => {
        setIsPlaying(false);
        setActiveIndex(-1);
        setIsLightOn(false);
      }
    );
  };

  return (
    <div className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#1F352E] p-4 text-[#F5ECE0] shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#C8DDD4]">
          <Flashlight className="h-4 w-4 text-[#F4C430]" />
          <span>Sinyal Morse (Audio + Cahaya)</span>
        </div>
        <button
          type="button"
          onClick={() => setLocalSound((v) => !v)}
          className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-white/20"
        >
          {localSound ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          {localSound ? 'Suara Aktif' : 'Bisu'}
        </button>
      </div>

      {/* Synchronized Signal Lantern SVG */}
      <div className="my-4 flex flex-col items-center">
        <div
          className={`flex h-24 w-24 items-center justify-center rounded-full border-4 transition-all duration-75 ${
            isLightOn
              ? 'lantern-on border-[#FFF3B0] bg-[#FFD452]'
              : 'border-[#4D6E62] bg-[#2B483E]'
          }`}
        >
          <svg viewBox="0 0 64 64" className="h-14 w-14">
            <rect
              x="22"
              y="10"
              width="20"
              height="6"
              rx="2"
              fill={isLightOn ? '#5C3A21' : '#8BA69B'}
            />
            <path
              d="M18,22 Q32,14 46,22 L43,46 Q32,52 21,46 Z"
              fill={isLightOn ? '#FFFCE1' : '#406055'}
              stroke={isLightOn ? '#D96B27' : '#8BA69B'}
              strokeWidth="2.5"
            />
            <circle
              cx="32"
              cy="34"
              r={isLightOn ? '9' : '6'}
              fill={isLightOn ? '#FF9F1C' : '#658579'}
            />
          </svg>
        </div>
        <span className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#B6CFC5]">
          {isLightOn ? 'Sinyal Menyala' : isPlaying ? 'Jeda Antar-Simbol' : 'Siap Diputar'}
        </span>
      </div>

      {/* Visual Transcript (Accessible for deaf/hard-of-hearing or noisy places) */}
      <div className="rounded-xl bg-[#142520] px-3 py-3 text-center font-mono text-lg tracking-wider sm:text-xl">
        <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2 leading-none">
          {morseCode.split('').map((ch, idx) => {
            const isCurrent = idx === activeIndex && isLightOn;
            if (ch === ' ') {
              return <span key={idx} className="inline-block w-3" />;
            }
            if (ch === '/') {
              return (
                <span key={idx} className="mx-1.5 font-bold text-[#F08C42]">
                  /
                </span>
              );
            }
            return (
              <span
                key={idx}
                className={`inline-flex h-6 items-center justify-center rounded px-1 font-bold transition-all ${
                  isCurrent
                    ? 'scale-125 bg-[#FFD452] text-[#2D2016]'
                    : 'text-[#F5ECE0]'
                }`}
              >
                {ch === '.' ? '•' : '—'}
              </span>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handlePlay}
          className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition sm:flex-none ${
            isPlaying
              ? 'bg-[#C62828] text-white hover:bg-[#A61E1E]'
              : 'bg-[#D96B27] text-white hover:bg-[#C05B1D]'
          }`}
        >
          {isPlaying ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
          {isPlaying ? 'Hentikan' : 'Putar Sinyal'}
        </button>

        <div className="flex items-center gap-1 rounded-xl bg-white/10 p-1">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                speed === s
                  ? 'bg-[#F5ECE0] text-[#1F352E]'
                  : 'text-[#CFE3DA] hover:bg-white/10'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
