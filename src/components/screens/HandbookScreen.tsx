import { useState } from 'react';
import { BookOpen, Volume2 } from 'lucide-react';
import {
  encodeAN,
  encodeAngka,
  encodeAZ,
  encodeBalikSafe,
  encodeKimia,
  encodeKoordinat,
  encodeSandiJam,
  KOORDINAT_COLS,
  KOORDINAT_GRID,
  KOORDINAT_ROWS,
  MORSE_DIGITS,
  MORSE_LETTERS,
  MORSE_MAP,
  TRAIL_MARKS,
} from '../../lib/ciphers-helper';
import { soundEngine } from '../../lib/audio';
import type { AppSettings, HandbookSectionId } from '../../types';
import { CompassSvg } from '../visuals/CompassSvg';
import { KotakLegendGrid } from '../visuals/KotakGlyphs';
import { RumputDisplay } from '../visuals/RumputGlyphs';
import { SemaphoreFigure } from '../visuals/SemaphoreVisualizer';
import { TrailMarkSvg } from '../visuals/TrailMarkSvg';

interface Props {
  activeTab: HandbookSectionId;
  onTabChange: (tab: HandbookSectionId) => void;
  settings: AppSettings;
}

const TABS: Array<{ id: HandbookSectionId; label: string }> = [
  { id: 'dasar', label: 'Dasar & AN/AZ' },
  { id: 'morse', label: 'Morse' },
  { id: 'semaphore', label: 'Semaphore' },
  { id: 'rumput', label: 'Rumput' },
  { id: 'kotak', label: 'Kotak I–III' },
  { id: 'koordinat', label: 'Koordinat' },
  { id: 'kimia', label: 'Kimia' },
  { id: 'jam', label: 'Sandi Jam' },
  { id: 'jejak', label: 'Kompas & Jejak' },
];

export function HandbookScreen({ activeTab, onTabChange, settings }: Props) {
  const [sampleText, setSampleText] = useState('PRAMUKA');
  const [selectedSem, setSelectedSem] = useState('A');
  const [selectedMorse, setSelectedMorse] = useState<string | null>(null);
  const [kotakVar, setKotakVar] = useState<1 | 2 | 3>(1);

  const playLetterMorse = (ch: string) => {
    const code = MORSE_MAP[ch];
    if (!code) return;
    setSelectedMorse(ch);
    soundEngine.playMorseSymbolSequence(
      code,
      100,
      settings.morseFrequency,
      settings.soundEnabled
    );
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 px-4 pt-5 pb-28">
      <div className="rounded-2xl border-2 border-[#5C3A21]/18 bg-[#FFFAF2] p-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2E5E4E] text-white">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-[#2D2016]">
              Buku Saku Digital
            </h1>
            <p className="text-xs text-[#655140]">
              Panduan interaktif sandi, isyarat, dan tanda jejak resmi Gerakan Pramuka.
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable Tabs on mobile, wrapped cleanly on wider screens */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onTabChange(t.id)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold ${
              activeTab === t.id
                ? 'bg-[#2E5E4E] text-white shadow-xs'
                : 'border border-[#EADBC6] bg-[#FFFAF2] text-[#5C3A21] hover:bg-[#EADBC6]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Shared Live Preview Input for text-based cipher tabs */}
      {['dasar', 'rumput', 'koordinat', 'kimia', 'jam'].includes(activeTab) && (
        <div className="rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
          <label
            htmlFor="sample"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#655140]"
          >
            Coba Konversi Teks Sendiri
          </label>
          <input
            id="sample"
            type="text"
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value.toUpperCase())}
            maxLength={18}
            placeholder="Ketik kata (mis. PRAMUKA)"
            className="w-full rounded-xl border-2 border-[#EADBC6] bg-white px-3.5 py-2.5 font-mono text-sm font-bold uppercase tracking-widest text-[#2D2016] outline-none focus:border-[#2E5E4E]"
          />
        </div>
      )}

      {/* TAB: DASAR */}
      {activeTab === 'dasar' && (
        <div className="space-y-3">
          {[
            { title: 'Sandi Angka (A=1 ... Z=26)', val: encodeAngka(sampleText) },
            { title: 'Sandi Balik', val: encodeBalikSafe(sampleText) },
            { title: 'Sandi AN (A↔N, B↔O, dst.)', val: encodeAN(sampleText) },
            { title: 'Sandi AZ (A↔Z, B↔Y, dst.)', val: encodeAZ(sampleText) },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4"
            >
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#655140]">
                {item.title}
              </h3>
              <p className="mt-1.5 break-all font-mono text-lg font-extrabold tracking-widest text-[#2E5E4E]">
                {item.val || '-'}
              </p>
            </div>
          ))}

          <div className="rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#655140]">
              Tabel Pasangan Sandi AN
            </h3>
            <div className="overflow-x-auto">
              <div className="grid min-w-[360px] grid-cols-13 gap-1 text-center font-mono text-xs font-bold">
                {'ABCDEFGHIJKLM'.split('').map((ch) => (
                  <div key={ch} className="rounded bg-[#2E5E4E] py-1 text-white">
                    {ch}
                  </div>
                ))}
                {'NOPQRSTUVWXYZ'.split('').map((ch) => (
                  <div key={ch} className="rounded bg-[#EADBC6] py-1 text-[#5C3A21]">
                    {ch}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: MORSE */}
      {activeTab === 'morse' && (
        <div className="space-y-3 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-[#2D2016]">
                Tabel Sandi Morse Interaktif
              </h2>
              <p className="text-xs text-[#655140]">
                Ketuk huruf atau angka untuk mendengar bunyi <em>tit-dah</em>.
              </p>
            </div>
            {selectedMorse && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2E5E4E] px-3 py-1 font-mono text-xs font-bold text-white">
                <Volume2 className="h-3.5 w-3.5" />
                {selectedMorse}: {MORSE_MAP[selectedMorse]}
              </span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {MORSE_LETTERS.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => playLetterMorse(ch)}
                className={`flex flex-col items-center rounded-xl border p-2.5 ${
                  selectedMorse === ch
                    ? 'border-[#D96B27] bg-[#D96B27]/12'
                    : 'border-[#EADBC6] bg-white hover:border-[#2E5E4E]'
                }`}
              >
                <span className="text-base font-extrabold text-[#2D2016]">{ch}</span>
                <span className="mt-0.5 font-mono text-sm font-black tracking-widest text-[#2E5E4E]">
                  {MORSE_MAP[ch].replace(/\./g, '•').replace(/-/g, '—')}
                </span>
              </button>
            ))}
          </div>

          <h3 className="pt-2 text-xs font-bold uppercase tracking-wide text-[#655140]">
            Angka 0–9
          </h3>
          <div className="grid grid-cols-5 gap-2">
            {MORSE_DIGITS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => playLetterMorse(d)}
                className="flex flex-col items-center rounded-xl border border-[#EADBC6] bg-white p-2 hover:border-[#2E5E4E]"
              >
                <span className="text-sm font-extrabold text-[#2D2016]">{d}</span>
                <span className="mt-0.5 font-mono text-xs font-black tracking-wider text-[#5C3A21]">
                  {MORSE_MAP[d].replace(/\./g, '•').replace(/-/g, '—')}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB: SEMAPHORE */}
      {activeTab === 'semaphore' && (
        <div className="space-y-4 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
          <div className="flex flex-col items-center">
            <SemaphoreFigure
              letter={selectedSem}
              size={215}
              showGuide={true}
              label={`Huruf ${selectedSem}`}
            />
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-9">
            {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setSelectedSem(ch)}
                className={`flex h-9 items-center justify-center rounded-lg text-xs font-extrabold transition ${
                  selectedSem === ch
                    ? 'bg-[#D96B27] text-white shadow'
                    : 'border border-[#EADBC6] bg-white text-[#5C3A21] hover:bg-[#EADBC6]'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB: RUMPUT */}
      {activeTab === 'rumput' && (
        <div className="space-y-3 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
          <h2 className="text-sm font-extrabold text-[#2D2016]">
            Pratinjau Sandi Rumput
          </h2>
          <p className="text-xs leading-relaxed text-[#655140]">
            Rumput pendek melambangkan <strong>titik (.)</strong> dan rumput tinggi
            melambangkan <strong>strip (-)</strong> sesuai pola Sandi Morse.
          </p>
          <RumputDisplay text={sampleText || 'PRAMUKA'} compact />
        </div>
      )}

      {/* TAB: KOTAK */}
      {activeTab === 'kotak' && (
        <div className="space-y-3 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#2D2016]">
              Kunci Sandi Kotak
            </h2>
            <div className="flex rounded-xl bg-[#EADBC6] p-1">
              {([1, 2, 3] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setKotakVar(v)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    kotakVar === v ? 'bg-[#2E5E4E] text-white' : 'text-[#5C3A21]'
                  }`}
                >
                  Kotak {v === 1 ? 'I' : v === 2 ? 'II' : 'III'}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-[#655140]">
            {kotakVar === 1 &&
              'Kotak I: 2 huruf per sel (A–R pada kisi 3×3, S–Z pada silang). Huruf kedua diberi 1 titik.'}
            {kotakVar === 2 &&
              'Kotak II: 3 huruf per sel pada kisi 3×3. Huruf ke-1 tanpa titik, ke-2 satu titik, ke-3 dua titik.'}
            {kotakVar === 3 &&
              'Kotak III (standar pembelajaran aplikasi ini): susunan huruf terbalik dari Z hingga A pada sel kotak dan silang.'}
          </p>
          <KotakLegendGrid variant={kotakVar} />
        </div>
      )}

      {/* TAB: KOORDINAT */}
      {activeTab === 'koordinat' && (
        <div className="space-y-3 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
          <h2 className="text-sm font-extrabold text-[#2D2016]">
            Kisi Sandi Koordinat (A–F × 1–5)
          </h2>
          <p className="text-xs text-[#655140]">
            Hasil konversi <strong>{sampleText || 'PRAMUKA'}</strong>:{' '}
            <span className="font-mono font-bold text-[#2E5E4E]">
              {encodeKoordinat(sampleText || 'PRAMUKA')}
            </span>
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[300px] border-collapse text-center font-mono text-sm">
              <thead>
                <tr>
                  <th className="p-1.5 text-xs text-[#7D6650]" />
                  {KOORDINAT_COLS.map((c) => (
                    <th key={c} className="rounded bg-[#2E5E4E] p-1.5 text-xs font-bold text-white">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {KOORDINAT_GRID.map((row, rIdx) => (
                  <tr key={rIdx}>
                    <th className="rounded bg-[#5C3A21] p-1.5 text-xs font-bold text-white">
                      {KOORDINAT_ROWS[rIdx]}
                    </th>
                    {row.map((ch) => (
                      <td
                        key={ch}
                        className="border border-[#EADBC6] bg-white p-2 font-bold text-[#2D2016]"
                      >
                        {ch}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: KIMIA */}
      {activeTab === 'kimia' && (
        <div className="space-y-3 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
          <h2 className="text-sm font-extrabold text-[#2D2016]">
            Aturan &amp; Konverter Sandi Kimia
          </h2>
          <p className="text-xs leading-relaxed text-[#655140]">
            Setiap huruf diubah terlebih dahulu menjadi Morse. Titik (<code>.</code>)
            ditulis sebagai <strong>O</strong>, strip (<code>-</code>) sebagai{' '}
            <strong>H</strong>, dan jumlah simbol yang sama berturutan ditulis
            sebagai angka indeks bawah (contoh: <code>...</code> = O₃).
          </p>
          <div className="rounded-xl bg-[#F5ECE0] p-4 text-center font-mono text-lg font-extrabold text-[#2E5E4E]">
            {encodeKimia(sampleText || 'BAKTI')}
          </div>
        </div>
      )}

      {/* TAB: SANDI JAM */}
      {activeTab === 'jam' && (
        <div className="space-y-3 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
          <h2 className="text-sm font-extrabold text-[#2D2016]">
            Aturan &amp; Konverter Sandi Jam
          </h2>
          <p className="text-xs leading-relaxed text-[#655140]">
            Dengan titik awal <strong>07.00 = A</strong> dan selisih{' '}
            <strong>+5 menit</strong> per huruf (07.05 = B, 07.10 = C, dst.).
          </p>
          <div className="rounded-xl bg-[#F5ECE0] p-4 text-center font-mono text-base font-extrabold text-[#5C3A21]">
            {encodeSandiJam(sampleText || 'KARYA', '07:00', 5)}
          </div>
        </div>
      )}

      {/* TAB: KOMPAS & JEJAK */}
      {activeTab === 'jejak' && (
        <div className="space-y-4">
          <div className="flex flex-col items-center rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
            <h2 className="mb-2 text-sm font-extrabold text-[#2D2016]">
              8 Arah Mata Angin Kompas
            </h2>
            <CompassSvg interactive={false} size={220} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {TRAIL_MARKS.map((mark) => (
              <div
                key={mark.id}
                className="flex items-center gap-3 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-3"
              >
                <div className="shrink-0">
                  <TrailMarkSvg markId={mark.id} size={74} />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-[#2D2016]">
                    {mark.name}
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#4E3C2D]">
                    {mark.meaning}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold text-[#7D6650]">
                    Media: {mark.material}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
