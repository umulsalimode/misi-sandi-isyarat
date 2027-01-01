import { KOTAK1_MAP, KOTAK2_MAP, KOTAK3_MAP, type KotakGlyphSpec } from '../../lib/ciphers';

interface GlyphProps {
  spec: KotakGlyphSpec;
  size?: number;
  stroke?: string;
}

export function KotakGlyph({ spec, size = 40, stroke = '#2D2016' }: GlyphProps) {
  const pad = 6;
  const max = size - pad;
  const mid = size / 2;

  const renderDots = (cx: number, cy: number) => {
    if (spec.dots === 1) {
      return <circle cx={cx} cy={cy} r={2.8} fill={stroke} />;
    }
    if (spec.dots === 2) {
      return (
        <>
          <circle cx={cx - 4.5} cy={cy} r={2.5} fill={stroke} />
          <circle cx={cx + 4.5} cy={cy} r={2.5} fill={stroke} />
        </>
      );
    }
    return null;
  };

  if (spec.kind === 'box') {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {spec.t && <line x1={pad} y1={pad} x2={max} y2={pad} stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />}
        {spec.r && <line x1={max} y1={pad} x2={max} y2={max} stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />}
        {spec.b && <line x1={pad} y1={max} x2={max} y2={max} stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />}
        {spec.l && <line x1={pad} y1={pad} x2={pad} y2={max} stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />}
        {renderDots(mid, mid)}
      </svg>
    );
  }

  // X-cross wedge shape
  let path = '';
  let dotPos = { x: mid, y: mid };
  if (spec.xDir === 'top') {
    path = `M${pad + 2},${pad + 4} L${mid},${max - 4} L${max - 2},${pad + 4}`;
    dotPos = { x: mid, y: mid - 4 };
  } else if (spec.xDir === 'bottom') {
    path = `M${pad + 2},${max - 4} L${mid},${pad + 4} L${max - 2},${max - 4}`;
    dotPos = { x: mid, y: mid + 5 };
  } else if (spec.xDir === 'left') {
    path = `M${pad + 4},${pad + 2} L${max - 4},${mid} L${pad + 4},${max - 2}`;
    dotPos = { x: mid - 5, y: mid };
  } else {
    path = `M${max - 4},${pad + 2} L${pad + 4},${mid} L${max - 4},${max - 2}`;
    dotPos = { x: mid + 5, y: mid };
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <path d={path} fill="none" stroke={stroke} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      {renderDots(dotPos.x, dotPos.y)}
    </svg>
  );
}

interface WordProps {
  text: string;
  variant: 1 | 2 | 3;
}

export function KotakWordDisplay({ text, variant }: WordProps) {
  const map = variant === 1 ? KOTAK1_MAP : variant === 2 ? KOTAK2_MAP : KOTAK3_MAP;
  const words = text.toUpperCase().trim().split(/\s+/);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[#5C3A21]/20 bg-[#FFFAF2] px-4 py-4">
      {words.map((word, wIdx) => (
        <div key={wIdx} className="flex flex-wrap items-center justify-center gap-2">
          {word.split('').map((ch, cIdx) => {
            const spec = map[ch];
            if (!spec) return null;
            return (
              <div
                key={`${wIdx}-${cIdx}`}
                className="flex h-14 w-14 items-center justify-center rounded-xl bg-white shadow-xs ring-1 ring-[#5C3A21]/20"
              >
                <KotakGlyph spec={spec} size={46} stroke="#2E5E4E" />
              </div>
            );
          })}
          {wIdx < words.length - 1 && (
            <span className="mx-1 text-base font-bold text-[#655140]">/</span>
          )}
        </div>
      ))}
    </div>
  );
}

export function KotakLegendGrid({ variant }: { variant: 1 | 2 | 3 }) {
  const map = variant === 1 ? KOTAK1_MAP : variant === 2 ? KOTAK2_MAP : KOTAK3_MAP;
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
      {letters.map((ch) => (
        <div
          key={ch}
          className="flex flex-col items-center rounded-lg border border-[#5C3A21]/15 bg-white p-1.5"
        >
          <KotakGlyph spec={map[ch]} size={34} stroke="#5C3A21" />
          <span className="mt-0.5 text-xs font-extrabold text-[#2E5E4E]">{ch}</span>
        </div>
      ))}
    </div>
  );
}
