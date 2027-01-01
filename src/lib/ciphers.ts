// Authentic Indonesian Scouting (Gerakan Pramuka) cipher definitions & encoders

export const MORSE_MAP: Record<string, string> = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
};

export const MORSE_LETTERS = Object.keys(MORSE_MAP).filter((k) => k >= 'A' && k <= 'Z');
export const MORSE_DIGITS = Object.keys(MORSE_MAP).filter((k) => k >= '0' && k <= '9');

export function encodeMorse(text: string): string {
  return text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        .split('')
        .map((ch) => MORSE_MAP[ch] ?? '')
        .filter(Boolean)
        .join(' ')
    )
    .join(' / ');
}

export function encodeAN(text: string): string {
  return text
    .toUpperCase()
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 77) return String.fromCharCode(code + 13);
      if (code >= 78 && code <= 90) return String.fromCharCode(code - 13);
      return ch;
    })
    .join('');
}

export function encodeAZ(text: string): string {
  return text
    .toUpperCase()
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(90 - (code - 65));
      return ch;
    })
    .join('');
}

export function encodeReverse(text: string): string {
  return text.toUpperCase().split('').reverse().join('');
}

export function encodeAngka(text: string): string {
  return text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        .split('')
        .map((ch) => {
          const code = ch.charCodeAt(0);
          if (code >= 65 && code <= 90) return String(code - 64);
          return ch;
        })
        .join('-')
    )
    .join(' / ');
}

/**
 * Sandi Kimia (aturan umum Gerakan Pramuka):
 * - Titik (.) diubah menjadi huruf vokal O (dapat diberi indeks jumlah bila berurutan)
 * - Strip (-) diubah menjadi huruf konsonan H (dapat diberi indeks jumlah bila berurutan)
 * - Pemisah antarhuruf memakai tanda '+', pemisah antarkata memakai '  /  '
 */
const SUBSCRIPTS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
function toSubscript(n: number): string {
  return n <= 1
    ? ''
    : String(n)
        .split('')
        .map((d) => SUBSCRIPTS[Number(d)] ?? d)
        .join('');
}

export function encodeKimia(text: string): string {
  return text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        .split('')
        .map((ch) => {
          const morse = MORSE_MAP[ch];
          if (!morse) return '';
          let out = '';
          let i = 0;
          while (i < morse.length) {
            const sym = morse[i];
            let count = 1;
            while (i + count < morse.length && morse[i + count] === sym) {
              count++;
            }
            const elem = sym === '.' ? 'O' : 'H';
            out += elem + toSubscript(count);
            i += count;
          }
          return out;
        })
        .filter(Boolean)
        .join(' + ')
    )
    .join('   /   ');
}

/**
 * Sandi Koordinat (Kisi 5x6: Baris A-E, Kolom 1-6 — mencakup A-Z tanpa ambiguitas I/J)
 * Contoh: A = A1, B = A2, ..., F = A6, G = B1, ..., Z = E2
 */
export const KOORDINAT_ROWS = ['1', '2', '3', '4', '5'];
export const KOORDINAT_COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const KOORDINAT_GRID: string[][] = [
  ['A', 'B', 'C', 'D', 'E', 'F'],
  ['G', 'H', 'I', 'J', 'K', 'L'],
  ['M', 'N', 'O', 'P', 'Q', 'R'],
  ['S', 'T', 'U', 'V', 'W', 'X'],
  ['Y', 'Z', '0', '1', '2', '3'],
];

const KOORDINAT_LOOKUP: Record<string, string> = {};
KOORDINAT_GRID.forEach((row, rIdx) => {
  row.forEach((ch, cIdx) => {
    KOORDINAT_LOOKUP[ch] = `${KOORDINAT_COLS[cIdx]}${KOORDINAT_ROWS[rIdx]}`;
  });
});

export function encodeKoordinat(text: string): string {
  return text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        .split('')
        .map((ch) => KOORDINAT_LOOKUP[ch] ?? ch)
        .join(' ')
    )
    .join('  /  ');
}

/**
 * Sandi Jam: Huruf A dimulai pada baseTime (default 07:00), bertambah stepMinutes tiap huruf.
 */
export function encodeSandiJam(
  text: string,
  baseTime = '07:00',
  stepMinutes = 5
): string {
  const [bh, bm] = baseTime.split(':').map(Number);
  const baseTotal = bh * 60 + bm;
  return text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        .split('')
        .map((ch) => {
          const code = ch.charCodeAt(0);
          if (code >= 65 && code <= 90) {
            const total = baseTotal + (code - 65) * stepMinutes;
            const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
            const mm = String(total % 60).padStart(2, '0');
            return `${hh}.${mm}`;
          }
          return ch;
        })
        .join(' - ')
    )
    .join('  /  ');
}

/**
 * Semaphore positions from VIEWER's perspective (facing the signaler).
 * 8 clock positions around the character:
 * D = 6:00 (down), LL = 7:30, L = 9:00, UL = 10:30, U = 12:00, UR = 1:30, R = 3:00, LR = 4:30
 * Angle in degrees where 0 = viewer's Right (3:00), 90 = Down (6:00), 180 = Left (9:00), -90 = Up (12:00).
 */
export type SemPos = 'D' | 'LL' | 'L' | 'UL' | 'U' | 'UR' | 'R' | 'LR';

export const SEM_ANGLES: Record<SemPos, number> = {
  R: 0,
  LR: 45,
  D: 90,
  LL: 135,
  L: 180,
  UL: -135,
  U: -90,
  UR: -45,
};

// [rightArmPos (left side of viewer normally), leftArmPos (right side of viewer normally)]
export const SEMAPHORE_MAP: Record<string, [SemPos, SemPos]> = {
  A: ['LL', 'D'],
  B: ['L', 'D'],
  C: ['UL', 'D'],
  D: ['U', 'D'],
  E: ['D', 'UR'],
  F: ['D', 'R'],
  G: ['D', 'LR'],
  H: ['L', 'LL'],
  I: ['UL', 'LL'],
  J: ['U', 'R'],
  K: ['LL', 'U'],
  L: ['LL', 'UR'],
  M: ['LL', 'R'],
  N: ['LL', 'LR'],
  O: ['L', 'UL'],
  P: ['L', 'U'],
  Q: ['L', 'UR'],
  R: ['L', 'R'],
  S: ['L', 'LR'],
  T: ['UL', 'U'],
  U: ['UL', 'UR'],
  V: ['U', 'LR'],
  W: ['R', 'UR'],
  X: ['LR', 'UR'],
  Y: ['UL', 'R'],
  Z: ['R', 'LR'],
};

/**
 * Sandi Kotak I, II, III cell definitions
 * border flags: t=top, r=right, b=bottom, l=left (for 3x3 box cells)
 * xShape: 'top' (V pointing down), 'left' (>), 'right' (<), 'bottom' (^ pointing up)
 */
export interface KotakGlyphSpec {
  kind: 'box' | 'x';
  // for box
  t?: boolean;
  r?: boolean;
  b?: boolean;
  l?: boolean;
  // for x
  xDir?: 'top' | 'right' | 'bottom' | 'left';
  dots: number; // 0, 1, or 2
}

const BOX_CELLS: Array<Pick<KotakGlyphSpec, 't' | 'r' | 'b' | 'l'>> = [
  { r: true, b: true }, // 0: top-left (AB)
  { l: true, r: true, b: true }, // 1: top-mid (CD)
  { l: true, b: true }, // 2: top-right (EF)
  { t: true, r: true, b: true }, // 3: mid-left (GH)
  { t: true, l: true, r: true, b: true }, // 4: center (IJ)
  { t: true, l: true, b: true }, // 5: mid-right (KL)
  { t: true, r: true }, // 6: bot-left (MN)
  { t: true, l: true, r: true }, // 7: bot-mid (OP)
  { t: true, l: true }, // 8: bot-right (QR)
];

const X_DIRS: Array<'top' | 'left' | 'right' | 'bottom'> = [
  'top', // V (S/T)
  'left', // > (U/V)
  'right', // < (W/X)
  'bottom', // ^ (Y/Z)
];

export const KOTAK1_MAP: Record<string, KotakGlyphSpec> = {};
'ABCDEFGHIJKLMNOPQR'.split('').forEach((ch, idx) => {
  KOTAK1_MAP[ch] = {
    kind: 'box',
    ...BOX_CELLS[Math.floor(idx / 2)],
    dots: idx % 2,
  };
});
'STUVWXYZ'.split('').forEach((ch, idx) => {
  KOTAK1_MAP[ch] = {
    kind: 'x',
    xDir: X_DIRS[Math.floor(idx / 2)],
    dots: idx % 2,
  };
});

export const KOTAK2_MAP: Record<string, KotakGlyphSpec> = {};
'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((ch, idx) => {
  KOTAK2_MAP[ch] = {
    kind: 'box',
    ...BOX_CELLS[Math.floor(idx / 3)],
    dots: idx % 3,
  };
});

/**
 * Sandi Kotak III (varian standar pembelajaran digital: huruf mengisi kotak & silang
 * dengan urutan berlawanan / dimulai dari 3 huruf per sel X & 2 huruf per sel kotak,
 * serta ditampilkan lengkap pada Buku Saku Digital sehingga konsisten & jelas).
 */
export const KOTAK3_MAP: Record<string, KotakGlyphSpec> = {};
const KOTAK3_ORDER = 'ZYXWVUTSRQPONMLKJIHGFEDCBA'.split('');
KOTAK3_ORDER.slice(0, 18).forEach((ch, idx) => {
  KOTAK3_MAP[ch] = {
    kind: 'box',
    ...BOX_CELLS[Math.floor(idx / 2)],
    dots: idx % 2,
  };
});
KOTAK3_ORDER.slice(18).forEach((ch, idx) => {
  KOTAK3_MAP[ch] = {
    kind: 'x',
    xDir: X_DIRS[Math.floor(idx / 2)],
    dots: idx % 2,
  };
});

export interface CompassDirDef {
  id: string;
  code: string;
  name: string;
  degree: number;
}

export const COMPASS_DIRECTIONS: CompassDirDef[] = [
  { id: 'U', code: 'U', name: 'Utara', degree: 0 },
  { id: 'TL', code: 'TL', name: 'Timur Laut', degree: 45 },
  { id: 'T', code: 'T', name: 'Timur', degree: 90 },
  { id: 'TG', code: 'TG', name: 'Tenggara', degree: 135 },
  { id: 'S', code: 'S', name: 'Selatan', degree: 180 },
  { id: 'BD', code: 'BD', name: 'Barat Daya', degree: 225 },
  { id: 'B', code: 'B', name: 'Barat', degree: 270 },
  { id: 'BL', code: 'BL', name: 'Barat Laut', degree: 315 },
];

export interface TrailMarkDef {
  id: string;
  name: string;
  meaning: string;
  material: string;
}

export const TRAIL_MARKS: TrailMarkDef[] = [
  {
    id: 'jalan-terus',
    name: 'Panah Lurus',
    meaning: 'Jalan terus ke arah yang ditunjuk ujung panah.',
    material: 'Ranting atau goresan tanah',
  },
  {
    id: 'belok-kanan',
    name: 'Panah Belok Kanan',
    meaning: 'Belok ke arah kanan pada persimpangan berikutnya.',
    material: 'Goresan tanah atau ranting',
  },
  {
    id: 'jangan-dilalui',
    name: 'Tanda Silang (Jangan Dilalui)',
    meaning: 'Jalur ini tidak aman atau bukan jalur ekspedisi.',
    material: 'Dua ranting bersilang',
  },
  {
    id: 'tujuan-tercapai',
    name: 'Lingkaran Bertitik (Pos / Tujuan)',
    meaning: 'Surat disembunyikan dekat sini atau telah sampai di tujuan.',
    material: 'Batu atau goresan tanah',
  },
  {
    id: 'bahaya',
    name: 'Tiga Batu Bersusun',
    meaning: 'Ada bahaya atau rintangan di depan; harap waspada.',
    material: 'Tiga buah batu ditumpuk',
  },
  {
    id: 'kembali',
    name: 'Rumput Diikat ke Atas',
    meaning: 'Berjalan terus mengikuti jalur yang telah ditetapkan.',
    material: 'Ujung ilalang atau rumput',
  },
];

export function normalizeAnswer(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
