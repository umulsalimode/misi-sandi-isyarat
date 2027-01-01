interface Props {
  markId: string;
  size?: number;
}

export function TrailMarkSvg({ markId, size = 120 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className="select-none"
      role="img"
      aria-label={`Tanda jejak ${markId}`}
    >
      <rect
        x="4"
        y="4"
        width="112"
        height="112"
        rx="18"
        fill="#EFE3D0"
        stroke="#5C3A21"
        strokeWidth="2.5"
        strokeOpacity="0.25"
      />
      {markId === 'jalan-terus' && (
        <g stroke="#5C3A21" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1="22" y1="60" x2="96" y2="60" />
          <polyline points="72,38 96,60 72,82" />
        </g>
      )}
      {markId === 'belok-kanan' && (
        <g stroke="#5C3A21" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M32,92 L32,48 L92,48" />
          <polyline points="72,28 92,48 72,68" />
        </g>
      )}
      {markId === 'jangan-dilalui' && (
        <g stroke="#9E2A2B" strokeWidth="9" strokeLinecap="round">
          <line x1="28" y1="28" x2="92" y2="92" />
          <line x1="92" y1="28" x2="28" y2="92" />
        </g>
      )}
      {markId === 'tujuan-tercapai' && (
        <g fill="none" stroke="#2E5E4E" strokeWidth="6">
          <circle cx="60" cy="60" r="32" />
          <circle cx="60" cy="60" r="8" fill="#2E5E4E" />
        </g>
      )}
      {markId === 'bahaya' && (
        <g stroke="#5C3A21" strokeWidth="3">
          <ellipse cx="60" cy="86" rx="34" ry="12" fill="#8C7B6B" />
          <ellipse cx="60" cy="63" rx="25" ry="11" fill="#A09080" />
          <ellipse cx="60" cy="42" rx="16" ry="10" fill="#B6A898" />
        </g>
      )}
      {markId === 'kembali' && (
        <g stroke="#2E5E4E" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M38,94 Q50,62 60,26" />
          <path d="M82,94 Q70,62 60,26" />
          <path d="M46,66 Q60,58 74,66" stroke="#D96B27" strokeWidth="6" />
        </g>
      )}
    </svg>
  );
}
