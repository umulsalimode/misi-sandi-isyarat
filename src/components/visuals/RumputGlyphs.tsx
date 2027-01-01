import { MORSE_MAP } from '../../lib/ciphers';

interface Props {
  text: string;
  compact?: boolean;
}

/**
 * Renders authentic Sandi Rumput (short grass peak = dot '.', tall grass peak = dash '-')
 */
export function RumputDisplay({ text, compact = false }: Props) {
  const words = text.toUpperCase().trim().split(/\s+/);
  const bladeH_dot = compact ? 16 : 22;
  const bladeH_dash = compact ? 34 : 48;
  const bladeW = compact ? 9 : 13;
  const gap = compact ? 3 : 4;
  const baseY = compact ? 40 : 56;
  const svgH = compact ? 46 : 64;

  return (
    <div className="flex flex-wrap items-end justify-center gap-3 rounded-xl border border-[#2E5E4E]/25 bg-[#F2F8F3] px-4 py-4">
      {words.map((word, wIdx) => (
        <div key={wIdx} className="flex flex-wrap items-end justify-center gap-2">
          {word.split('').map((ch, cIdx) => {
            const morse = MORSE_MAP[ch];
            if (!morse) return null;
            const width = morse.length * (bladeW + gap) + 8;
            let cursorX = 4;

            return (
              <div
                key={`${wIdx}-${cIdx}`}
                className="flex flex-col items-center rounded-lg bg-white/80 px-1.5 pt-2 pb-1 shadow-xs ring-1 ring-[#2E5E4E]/15"
              >
                <svg width={width} height={svgH} viewBox={`0 0 ${width} ${svgH}`}>
                  <line
                    x1="2"
                    y1={baseY}
                    x2={width - 2}
                    y2={baseY}
                    stroke="#5C3A21"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  {morse.split('').map((sym, sIdx) => {
                    const h = sym === '.' ? bladeH_dot : bladeH_dash;
                    const x1 = cursorX;
                    const xm = cursorX + bladeW / 2;
                    const x2 = cursorX + bladeW;
                    cursorX += bladeW + gap;
                    return (
                      <path
                        key={sIdx}
                        d={`M${x1},${baseY} L${xm},${baseY - h} L${x2},${baseY}`}
                        fill="none"
                        stroke="#2E5E4E"
                        strokeWidth={compact ? 2.4 : 3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    );
                  })}
                </svg>
              </div>
            );
          })}
          {wIdx < words.length - 1 && (
            <div className="mx-1 self-center text-sm font-bold text-[#655140]">/</div>
          )}
        </div>
      ))}
    </div>
  );
}
