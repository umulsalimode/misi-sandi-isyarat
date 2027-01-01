import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { SEM_ANGLES, SEMAPHORE_MAP, type SemPos } from '../../lib/ciphers';

interface FigureProps {
  letter: string;
  size?: number;
  showGuide?: boolean;
  label?: string;
}

function getEndpoint(cx: number, cy: number, pos: SemPos, radius: number) {
  const rad = (SEM_ANGLES[pos] * Math.PI) / 180;
  return {
    x: cx + Math.cos(rad) * radius,
    y: cy + Math.sin(rad) * radius,
  };
}

/**
 * Renders a Scout figure from the VIEWER's perspective performing a Semaphore letter.
 * Red/yellow diagonal Scout Semaphore flags are mounted cleanly at the end of each pole.
 */
export function SemaphoreFigure({
  letter,
  size = 210,
  showGuide = true,
  label,
}: FigureProps) {
  const upper = letter.toUpperCase();
  const pair: [SemPos, SemPos] = SEMAPHORE_MAP[upper] ?? ['D', 'D'];
  const [rightArm, leftArm] = pair;

  // Shoulder anchor points (slightly wider for crisp leg/body clearance)
  const rShoulder = { x: 83, y: 102 };
  const lShoulder = { x: 117, y: 102 };

  const renderArm = (
    shoulder: { x: number; y: number },
    pos: SemPos,
    side: 'right' | 'left'
  ) => {
    const hand = getEndpoint(shoulder.x, shoulder.y, pos, 33);
    const poleTip = getEndpoint(shoulder.x, shoulder.y, pos, 68);
    const angleDeg = SEM_ANGLES[pos];

    // Keep flag drooping slightly outward so red-yellow triangles are clearly visible
    const isDown = pos === 'D';
    const flip = side === 'left' || pos === 'UR' || pos === 'R' || pos === 'LR' ? 1 : -1;

    return (
      <g key={`${side}-${pos}`}>
        {/* Flag pole */}
        <line
          x1={hand.x}
          y1={hand.y}
          x2={poleTip.x}
          y2={poleTip.y}
          stroke="#5C3A21"
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Flag rotated along pole axis */}
        <g transform={`translate(${poleTip.x}, ${poleTip.y}) rotate(${angleDeg})`}>
          {isDown ? (
            <g transform={`translate(-20, ${side === 'right' ? 2 : -21})`}>
              <polygon points="0,0 20,0 20,19 0,19" fill="#D9381E" />
              <polygon points="0,0 20,0 0,19" fill="#F4C430" />
              <rect x="0" y="0" width="20" height="19" fill="none" stroke="#5C3A21" strokeWidth="1" />
            </g>
          ) : (
            <g transform={`translate(-20, ${pos === 'L' || pos === 'R' ? 0 : flip > 0 ? 0 : -19})`}>
              <polygon points="0,0 20,0 20,19 0,19" fill="#D9381E" />
              <polygon points="0,0 20,0 0,19" fill="#F4C430" />
              <rect x="0" y="0" width="20" height="19" fill="none" stroke="#5C3A21" strokeWidth="1" />
            </g>
          )}
        </g>
        {/* Sleeve / arm */}
        <line
          x1={shoulder.x}
          y1={shoulder.y}
          x2={hand.x}
          y2={hand.y}
          stroke="#B5895A"
          strokeWidth={10}
          strokeLinecap="round"
        />
        <line
          x1={shoulder.x}
          y1={shoulder.y}
          x2={hand.x}
          y2={hand.y}
          stroke="#5C3A21"
          strokeWidth={1.2}
          strokeLinecap="round"
          opacity={0.35}
        />
        {/* Hand */}
        <circle cx={hand.x} cy={hand.y} r={5} fill="#E5B88B" stroke="#5C3A21" strokeWidth={1.2} />
      </g>
    );
  };

  // Detect across-body or downward positions so flags stay crisp & never hide behind legs
  const rCrosses = rightArm === 'R' || rightArm === 'UR' || rightArm === 'LR' || rightArm === 'D';
  const lCrosses = leftArm === 'L' || leftArm === 'UL' || leftArm === 'LL' || leftArm === 'D';

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        className="select-none"
        role="img"
        aria-label={`Isyarat Semaphore${label ? ` ${label}` : ''}`}
      >
        {/* Subtle 8-direction guide circle */}
        {showGuide && (
          <g opacity={0.28}>
            <circle
              cx="100"
              cy="102"
              r="76"
              fill="none"
              stroke="#5C3A21"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            {Object.entries(SEM_ANGLES).map(([key, deg]) => {
              const rad = (deg * Math.PI) / 180;
              const x = 100 + Math.cos(rad) * 76;
              const y = 102 + Math.sin(rad) * 76;
              return <circle key={key} cx={x} cy={y} r="2.6" fill="#5C3A21" />;
            })}
          </g>
        )}

        {/* Ground shadow */}
        <ellipse cx="100" cy="174" rx="28" ry="6" fill="#5C3A21" opacity={0.14} />

        {/* Back arms (non-crossing) */}
        {!rCrosses && renderArm(rShoulder, rightArm, 'right')}
        {!lCrosses && renderArm(lShoulder, leftArm, 'left')}

        {/* Legs */}
        <rect x="88" y="138" width="9.5" height="33" rx="4" fill="#4A2F1B" />
        <rect x="102.5" y="138" width="9.5" height="33" rx="4" fill="#4A2F1B" />

        {/* Uniform torso (light brown Pramuka shirt) */}
        <path
          d="M84,96 Q100,90 116,96 L118,140 L82,140 Z"
          fill="#C59A6B"
          stroke="#5C3A21"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Neckerchief / Setangan Leher (merah-putih) */}
        <polygon points="87,96 113,96 100,116" fill="#C62828" />
        <polygon points="91,96 109,96 100,110" fill="#FFFDF9" />
        <circle cx="100" cy="100" r="3" fill="#D96B27" />
        {/* Belt */}
        <rect x="82" y="134" width="36" height="6" rx="2" fill="#3D2615" />

        {/* Head & Scout cap */}
        <circle cx="100" cy="76" r="14" fill="#E5B88B" stroke="#5C3A21" strokeWidth="1.6" />
        <path
          d="M85,72 Q100,56 115,72 Z"
          fill="#5C3A21"
        />
        <rect x="84" y="70" width="32" height="4" rx="2" fill="#4A2F1B" />
        {/* Eyes & smile */}
        <circle cx="95" cy="77" r="1.5" fill="#2D2016" />
        <circle cx="105" cy="77" r="1.5" fill="#2D2016" />
        <path d="M96,83 Q100,86 104,83" fill="none" stroke="#5C3A21" strokeWidth="1.4" strokeLinecap="round" />

        {/* Crossing arms rendered cleanly in front */}
        {rCrosses && renderArm(rShoulder, rightArm, 'right')}
        {lCrosses && renderArm(lShoulder, leftArm, 'left')}
      </svg>
      {label && (
        <span className="mt-1 rounded-full bg-[#5C3A21]/10 px-3 py-0.5 text-xs font-bold text-[#5C3A21]">
          {label}
        </span>
      )}
    </div>
  );
}

interface PlayerProps {
  text: string;
}

export function SemaphorePlayer({ text }: PlayerProps) {
  const letters = text
    .toUpperCase()
    .split('')
    .filter((ch) => SEMAPHORE_MAP[ch] || ch === ' ');

  const [idx, setIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [slowMode, setSlowMode] = useState(false);

  useEffect(() => {
    setIdx(0);
    setIsPlaying(false);
  }, [text]);

  useEffect(() => {
    if (!isPlaying || letters.length === 0) return;
    const delay = slowMode ? 2200 : 1200;
    const timer = window.setTimeout(() => {
      if (idx + 1 < letters.length) {
        setIdx((prev) => prev + 1);
      } else {
        setIsPlaying(false);
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [isPlaying, idx, letters.length, slowMode]);

  const currentChar = letters[idx] ?? ' ';
  const isSpace = currentChar === ' ';

  return (
    <div className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-4 shadow-sm">
      <div className="flex flex-col items-center">
        <div className="mb-2 flex w-full items-center justify-between text-xs font-semibold text-[#655140]">
          <span>
            Huruf ke-{idx + 1} dari {letters.length}
          </span>
          <button
            type="button"
            onClick={() => setSlowMode((v) => !v)}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              slowMode
                ? 'bg-[#D96B27] text-white'
                : 'bg-[#EADBC6] text-[#5C3A21] hover:bg-[#DECAB0]'
            }`}
          >
            {slowMode ? 'Mode Lambat: Aktif' : 'Mode Lambat'}
          </button>
        </div>

        <div className="relative flex w-full items-center justify-center rounded-xl bg-gradient-to-b from-[#DCEEE7]/70 via-[#EEF5F0] to-[#E6D6BE]/60 py-2">
          <SemaphoreFigure
            letter={isSpace ? ' ' : currentChar}
            size={216}
            showGuide={true}
            label={isSpace ? 'Spasi / Istirahat' : undefined}
          />
        </div>

        {/* Step dots */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
          {letters.map((ch, i) => (
            <button
              key={`${i}-${ch}`}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setIdx(i);
              }}
              aria-label={`Pilih huruf ke-${i + 1}`}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                i === idx
                  ? 'bg-[#2E5E4E] text-white shadow'
                  : 'bg-[#EADBC6] text-[#5C3A21] hover:bg-[#DECAB0]'
              }`}
            >
              {ch === ' ' ? '␣' : i + 1}
            </button>
          ))}
        </div>

        {/* Playback controls */}
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setIdx((prev) => Math.max(0, prev - 1));
            }}
            disabled={idx === 0}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#5C3A21]/25 bg-white text-[#5C3A21] transition hover:bg-[#F5ECE0] disabled:opacity-40"
            aria-label="Huruf sebelumnya"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isPlaying && idx >= letters.length - 1) {
                setIdx(0);
              }
              setIsPlaying((v) => !v);
            }}
            className="flex h-11 items-center gap-2 rounded-xl bg-[#2E5E4E] px-5 text-sm font-bold text-white shadow transition hover:bg-[#1F4236]"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isPlaying ? 'Jeda' : 'Putar Isyarat'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setIdx((prev) => Math.min(letters.length - 1, prev + 1));
            }}
            disabled={idx >= letters.length - 1}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#5C3A21]/25 bg-white text-[#5C3A21] transition hover:bg-[#F5ECE0] disabled:opacity-40"
            aria-label="Huruf berikutnya"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIdx(0);
              setIsPlaying(true);
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#5C3A21]/25 bg-white text-[#5C3A21] transition hover:bg-[#F5ECE0]"
            aria-label="Ulangi dari awal"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
