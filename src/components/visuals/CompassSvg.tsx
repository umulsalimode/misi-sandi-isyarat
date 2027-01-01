import { COMPASS_DIRECTIONS } from '../../lib/ciphers';

interface Props {
  selectedId?: string | null;
  onSelect?: (dirId: string) => void;
  size?: number;
  interactive?: boolean;
}

export function CompassSvg({
  selectedId = null,
  onSelect,
  size = 248,
  interactive = true,
}: Props) {
  const cx = 130;
  const cy = 130;

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox="0 0 260 260"
        className="select-none"
        role="img"
        aria-label="Kompas 8 arah mata angin"
      >
        <circle cx={cx} cy={cy} r="118" fill="#FFFAF2" stroke="#5C3A21" strokeWidth="5" />
        <circle cx={cx} cy={cy} r="94" fill="#F5ECE0" stroke="#2E5E4E" strokeWidth="1.8" strokeDasharray="5 4" opacity="0.7" />

        {/* Crosshair lines */}
        <line x1={cx} y1={42} x2={cx} y2={218} stroke="#5C3A21" strokeWidth="1.2" opacity="0.22" />
        <line x1={42} y1={cy} x2={218} y2={cy} stroke="#5C3A21" strokeWidth="1.2" opacity="0.22" />
        <line x1={68} y1={68} x2={192} y2={192} stroke="#5C3A21" strokeWidth="1" opacity="0.18" />
        <line x1={192} y1={68} x2={68} y2={192} stroke="#5C3A21" strokeWidth="1" opacity="0.18" />

        {/* Decorative rose needle */}
        <g transform={`translate(${cx}, ${cy})`}>
          <polygon points="0,-64 11,0 0,8 -11,0" fill="#D96B27" />
          <polygon points="0,64 11,0 0,-8 -11,0" fill="#5C3A21" />
          <polygon points="56,0 0,9 -9,0 0,-9" fill="#2E5E4E" opacity="0.85" />
          <polygon points="-56,0 0,9 9,0 0,-9" fill="#2E5E4E" opacity="0.85" />
          <circle cx="0" cy="0" r="8" fill="#FFFAF2" stroke="#5C3A21" strokeWidth="3" />
        </g>

        {/* Directional selectable badges */}
        {COMPASS_DIRECTIONS.map((dir) => {
          const rad = ((dir.degree - 90) * Math.PI) / 180;
          const x = cx + Math.cos(rad) * 94;
          const y = cy + Math.sin(rad) * 94;
          const isSelected = selectedId === dir.id;

          return (
            <g
              key={dir.id}
              transform={`translate(${x}, ${y})`}
              onClick={() => interactive && onSelect?.(dir.id)}
              className={interactive ? 'cursor-pointer' : ''}
            >
              <circle
                r={dir.code.length === 1 ? 21 : 18}
                fill={isSelected ? '#2E5E4E' : '#FFFAF2'}
                stroke={isSelected ? '#D96B27' : '#5C3A21'}
                strokeWidth={isSelected ? 3.5 : 2}
              />
              <text
                y="4.5"
                textAnchor="middle"
                fontSize={dir.code.length === 1 ? 14 : 11}
                fontWeight="800"
                fill={isSelected ? '#FFFFFF' : '#2D2016'}
              >
                {dir.code}
              </text>
            </g>
          );
        })}
      </svg>
      {interactive && (
        <p className="mt-1 text-xs font-medium text-[#655140]">
          {selectedId
            ? `Pilihan saat ini: ${COMPASS_DIRECTIONS.find((d) => d.id === selectedId)?.name} (${selectedId})`
            : 'Ketuk salah satu arah pada lingkaran kompas'}
        </p>
      )}
    </div>
  );
}
