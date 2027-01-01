import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Star,
  AlertCircle,
  Award,
} from 'lucide-react';
import { GOLONGAN_MAP } from '../../data/missions';
import {
  encodeAN,
  encodeAngka,
  encodeAZ,
  encodeKimia,
  encodeKoordinat,
  encodeReverse,
  encodeSandiJam,
  normalizeAnswer,
} from '../../lib/ciphers';
import { soundEngine } from '../../lib/audio';
import type { AppSettings, BadgeDef, HandbookSectionId, Mission } from '../../types';
import { CompassSvg } from '../visuals/CompassSvg';
import { KotakWordDisplay } from '../visuals/KotakGlyphs';
import { MorsePlayer } from '../visuals/MorsePlayer';
import { RumputDisplay } from '../visuals/RumputGlyphs';
import { SemaphorePlayer } from '../visuals/SemaphoreVisualizer';
import { TrailMarkSvg } from '../visuals/TrailMarkSvg';

interface Props {
  mission: Mission;
  settings: AppSettings;
  onBack: () => void;
  onOpenHandbook: (tab: HandbookSectionId) => void;
  onCompleteMission: (result: {
    missionId: string;
    stars: number;
    elapsedSeconds: number;
    usedHint: boolean;
    xpReward: number;
  }) => BadgeDef[];
  nextMission: Mission | null;
  onGoToMission: (mission: Mission) => void;
}

export function MissionScreen({
  mission,
  settings,
  onBack,
  onOpenHandbook,
  onCompleteMission,
  nextMission,
  onGoToMission,
}: Props) {
  const meta = GOLONGAN_MAP[mission.golongan];
  const [answer, setAnswer] = useState('');
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [selectedCompassId, setSelectedCompassId] = useState<string | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [hintsOpened, setHintsOpened] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'info'; message: string } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [completion, setCompletion] = useState<{
    stars: number;
    xp: number;
    newBadges: BadgeDef[];
  } | null>(null);

  useEffect(() => {
    setAnswer('');
    setSelectedChoiceId(null);
    setSelectedCompassId(null);
    setWrongAttempts(0);
    setHintsOpened([]);
    setFeedback(null);
    setElapsed(0);
    setCompletion(null);
    soundEngine.stopAll();
  }, [mission.id]);

  useEffect(() => {
    if (completion) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [completion, mission.id]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const openHint = (index: number) => {
    if (!hintsOpened.includes(index)) {
      setHintsOpened((prev) => [...prev, index]);
    }
  };

  const computeStars = (wrongs: number, hintCount: number): number => {
    if (hintCount === 0 && wrongs <= 1 && elapsed <= mission.targetSeconds) return 3;
    if (hintCount <= 1 && wrongs <= 2) return 2;
    return 1;
  };

  const handleSuccess = () => {
    const stars = computeStars(wrongAttempts, hintsOpened.length);
    const newBadges = onCompleteMission({
      missionId: mission.id,
      stars,
      elapsedSeconds: elapsed,
      usedHint: hintsOpened.length > 0,
      xpReward: mission.xpReward,
    });
    soundEngine.playStamp(settings.soundEnabled);
    setCompletion({ stars, xp: mission.xpReward, newBadges });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (completion) return;

    if (mission.inputMode === 'compass') {
      if (!selectedCompassId) {
        setFeedback({ kind: 'info', message: 'Mohon ketuk salah satu arah pada kompas terlebih dahulu.' });
        return;
      }
      if (selectedCompassId === mission.compassTargetId) {
        handleSuccess();
      } else {
        setWrongAttempts((w) => w + 1);
        soundEngine.playWrong(settings.soundEnabled);
        setFeedback({
          kind: 'error',
          message: `Belum tepat (${selectedCompassId}). Amati kembali sudut mata angin yang diminta.`,
        });
      }
      return;
    }

    if (mission.inputMode === 'choice') {
      if (!selectedChoiceId) {
        setFeedback({ kind: 'info', message: 'Mohon pilih salah satu jawaban yang tersedia.' });
        return;
      }
      if (selectedChoiceId === mission.correctChoiceId) {
        handleSuccess();
      } else {
        setWrongAttempts((w) => w + 1);
        soundEngine.playWrong(settings.soundEnabled);
        setFeedback({
          kind: 'error',
          message: 'Jawaban belum sesuai. Silakan periksa kembali bentuk tanda jejak atau buka petunjuk.',
        });
      }
      return;
    }

    const normalized = normalizeAnswer(answer);
    if (!normalized) {
      setFeedback({ kind: 'info', message: 'Mohon ketik hasil terjemahan sebelum mengirim laporan.' });
      return;
    }
    const isMatch = mission.acceptedAnswers.some((acc) => normalizeAnswer(acc) === normalized);
    if (isMatch) {
      handleSuccess();
    } else {
      setWrongAttempts((w) => w + 1);
      soundEngine.playWrong(settings.soundEnabled);
      setFeedback({
        kind: 'error',
        message: 'Terjemahan belum tepat. Periksa kembali tiap huruf atau gunakan Buku Saku Digital.',
      });
    }
  };

  const renderCipherCard = () => {
    switch (mission.cipherType) {
      case 'compass':
        return (
          <div className="flex flex-col items-center rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-4 shadow-sm">
            <CompassSvg
              selectedId={selectedCompassId}
              onSelect={(id) => {
                setSelectedCompassId(id);
                setFeedback(null);
              }}
              size={252}
            />
          </div>
        );

      case 'trail_mark':
        return (
          <div className="flex flex-col items-center rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-5 shadow-sm">
            <TrailMarkSvg markId={mission.trailMarkId ?? 'jangan-dilalui'} size={136} />
            <span className="mt-2 text-xs font-semibold text-[#655140]">
              Tanda Jejak di Jalur Ekspedisi
            </span>
          </div>
        );

      case 'angka':
        return (
          <div className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-5 text-center shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#655140]">
              Kode Sandi Angka (A = 1 ... Z = 26)
            </span>
            <p className="mt-3 font-mono text-2xl font-extrabold tracking-widest text-[#2E5E4E] sm:text-3xl">
              {encodeAngka(mission.plainText)}
            </p>
          </div>
        );

      case 'an':
        return (
          <div className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-5 text-center shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#655140]">
              Pesan Sandi AN (A↔N, B↔O, dst.)
            </span>
            <p className="mt-3 font-mono text-2xl font-extrabold tracking-[0.22em] text-[#5C3A21] sm:text-3xl">
              {encodeAN(mission.plainText)}
            </p>
          </div>
        );

      case 'az':
        return (
          <div className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-5 text-center shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#655140]">
              Pesan Sandi AZ (A↔Z, B↔Y, dst.)
            </span>
            <p className="mt-3 font-mono text-2xl font-extrabold tracking-[0.18em] text-[#5C3A21] sm:text-3xl">
              {encodeAZ(mission.plainText)}
            </p>
          </div>
        );

      case 'balik':
        return (
          <div className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-5 text-center shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#655140]">
              Pesan Sandi Balik
            </span>
            <p className="mt-3 font-mono text-2xl font-extrabold tracking-[0.2em] text-[#5C3A21] sm:text-3xl">
              {encodeReverse(mission.plainText)}
            </p>
          </div>
        );

      case 'semaphore':
        return <SemaphorePlayer text={mission.plainText} />;

      case 'morse':
        return (
          <MorsePlayer
            text={mission.plainText}
            soundEnabled={settings.soundEnabled}
            frequency={settings.morseFrequency}
            defaultSpeed={settings.defaultMorseSpeed}
            defaultWpm={mission.defaultWpm ?? 10}
          />
        );

      case 'rumput':
        return <RumputDisplay text={mission.plainText} />;

      case 'kotak1':
        return <KotakWordDisplay text={mission.plainText} variant={1} />;

      case 'kotak2':
        return <KotakWordDisplay text={mission.plainText} variant={2} />;

      case 'kotak3':
        return <KotakWordDisplay text={mission.plainText} variant={3} />;

      case 'koordinat':
        return (
          <div className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-5 text-center shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#655140]">
              Sandi Koordinat (Kolom A–F, Baris 1–5)
            </span>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {encodeKoordinat(mission.plainText)
                .split(/\s+/)
                .map((token, idx) => (
                  <span
                    key={idx}
                    className={`rounded-xl px-3 py-2 font-mono text-lg font-extrabold ${
                      token === '/'
                        ? 'text-[#D96B27]'
                        : 'border border-[#2E5E4E]/25 bg-white text-[#2E5E4E] shadow-xs'
                    }`}
                  >
                    {token}
                  </span>
                ))}
            </div>
          </div>
        );

      case 'kimia':
        return (
          <div className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-5 text-center shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#655140]">
              Rumus Sandi Kimia (O = titik · H = strip)
            </span>
            <p className="mt-3 font-mono text-xl font-extrabold tracking-wide text-[#2E5E4E] sm:text-2xl">
              {encodeKimia(mission.plainText)}
            </p>
          </div>
        );

      case 'jam':
        return (
          <div className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-5 text-center shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#655140]">
              Sandi Jam ({mission.baseTime ?? '07:00'} = A, +{mission.timeStepMinutes ?? 5} menit/huruf)
            </span>
            <p className="mt-3 font-mono text-xl font-extrabold tracking-wide text-[#5C3A21] sm:text-2xl">
              {encodeSandiJam(
                mission.plainText,
                mission.baseTime ?? '07:00',
                mission.timeStepMinutes ?? 5
              )}
            </p>
          </div>
        );

      case 'chained':
        return (
          <div className="space-y-4">
            {mission.stages?.map((stage, sIdx) => (
              <div
                key={sIdx}
                className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-4 shadow-xs"
              >
                <span className="inline-block rounded-full bg-[#2E5E4E] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {stage.label}
                </span>
                <p className="mt-1.5 text-xs text-[#655140]">{stage.instruction}</p>
                <div className="mt-3">
                  {stage.cipherType === 'morse' ? (
                    <MorsePlayer
                      text={stage.plainText}
                      soundEnabled={settings.soundEnabled}
                      frequency={settings.morseFrequency}
                      defaultSpeed={settings.defaultMorseSpeed}
                      defaultWpm={11}
                    />
                  ) : (
                    <div className="rounded-xl bg-[#F5ECE0] px-4 py-3 text-center text-sm font-bold text-[#5C3A21]">
                      Aturan: Tukar setiap huruf hasil Tahap 1 dengan pasangan{' '}
                      <span className="font-mono text-[#2E5E4E]">A↔N, B↔O, ..., M↔Z</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-4 pb-28">
      {/* Top Action Bar */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.stopAll();
            onBack();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#5C3A21]/20 bg-[#FFFAF2] px-3 py-2 text-xs font-bold text-[#5C3A21] transition hover:bg-[#EADBC6]"
        >
          <ArrowLeft className="h-4 w-4" />
          Peta
        </button>

        <div className="flex items-center gap-2 text-xs font-bold text-[#5C3A21]">
          <span className="inline-flex items-center gap-1 rounded-xl bg-[#FFFAF2] px-2.5 py-1.5 ring-1 ring-[#5C3A21]/15">
            <Clock className="h-3.5 w-3.5 text-[#D96B27]" />
            {formatTime(elapsed)}
          </span>
          <button
            type="button"
            onClick={() => onOpenHandbook(mission.handbookTab)}
            className="inline-flex items-center gap-1 rounded-xl bg-[#2E5E4E] px-3 py-1.5 text-white transition hover:bg-[#1F4236]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Buku Saku
          </button>
        </div>
      </div>

      {/* Mission Header & Formal Briefing */}
      <div className="mb-4 rounded-2xl border-2 border-[#5C3A21]/18 bg-[#FFFAF2] p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
            style={{ backgroundColor: meta.accentColor }}
          >
            {meta.name} · Pos {mission.posNumber}
          </span>
          <span className="rounded-full bg-[#EADBC6] px-2.5 py-0.5 text-[10px] font-bold text-[#5C3A21]">
            {mission.cipherLabel}
          </span>
        </div>
        <h1 className="mt-2 text-xl font-extrabold text-[#2D2016]">
          {mission.title}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#4E3C2D]">
          {mission.storyBrief}
        </p>
      </div>

      {/* Cipher Visualizer */}
      <div className="mb-4">{renderCipherCard()}</div>

      {/* Answer Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-4 shadow-sm"
      >
        <p className="mb-3 text-sm font-bold text-[#2D2016]">{mission.taskPrompt}</p>

        {mission.inputMode === 'choice' && mission.choices && (
          <div className="mb-3 grid gap-2">
            {mission.choices.map((c) => {
              const selected = selectedChoiceId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedChoiceId(c.id);
                    setFeedback(null);
                  }}
                  className={`flex flex-col rounded-xl border-2 px-4 py-3 text-left transition ${
                    selected
                      ? 'border-[#2E5E4E] bg-[#2E5E4E]/10'
                      : 'border-[#EADBC6] bg-white hover:border-[#C7B299]'
                  }`}
                >
                  <span className="text-sm font-bold text-[#2D2016]">{c.label}</span>
                  {c.sublabel && (
                    <span className="text-xs text-[#655140]">{c.sublabel}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {mission.inputMode === 'text' && (
          <div className="mb-3">
            <input
              type="text"
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value.toUpperCase());
                setFeedback(null);
              }}
              placeholder="Ketik hasil terjemahan di sini..."
              autoComplete="off"
              autoCapitalize="characters"
              className="w-full rounded-xl border-2 border-[#EADBC6] bg-white px-4 py-3 font-mono text-base font-bold uppercase tracking-widest text-[#2D2016] placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-[#9B8570] outline-none transition focus:border-[#2E5E4E]"
            />
          </div>
        )}

        {feedback && (
          <div
            className={`mb-3 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              feedback.kind === 'error'
                ? 'bg-[#9E2A2B]/10 text-[#8F2425]'
                : 'bg-[#D96B27]/12 text-[#8E4312]'
            }`}
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{feedback.message}</span>
          </div>
        )}

        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2E5E4E] text-sm font-extrabold text-white shadow transition hover:bg-[#1F4236] active:scale-[0.99]"
        >
          <CheckCircle2 className="h-4 w-4" />
          Kirim Laporan Jawaban
        </button>
      </form>

      {/* Tiered Hints Drawer */}
      <div className="mt-4 rounded-2xl border border-[#5C3A21]/18 bg-[#FAF3E8] p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C3A21]">
            <Lightbulb className="h-4 w-4 text-[#D96B27]" />
            Petunjuk Bertingkat
          </div>
          <span className="text-[11px] font-semibold text-[#655140]">
            Potensi Bintang: {'★'.repeat(Math.max(1, 3 - hintsOpened.length))}
            {'☆'.repeat(Math.min(2, hintsOpened.length))}
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {mission.hints.map((hint, idx) => {
            const isOpen = hintsOpened.includes(idx);
            return isOpen ? (
              <div
                key={idx}
                className="rounded-xl border border-[#D96B27]/35 bg-[#FFFAF2] p-3 text-xs leading-relaxed text-[#4E3C2D]"
              >
                <span className="mb-0.5 block font-bold text-[#B54E14]">
                  Petunjuk {idx + 1}: {hint.label}
                </span>
                {hint.text}
              </div>
            ) : (
              <button
                key={idx}
                type="button"
                onClick={() => openHint(idx)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#5C3A21]/35 bg-white/70 px-3 py-2.5 text-xs font-bold text-[#5C3A21] transition hover:bg-white"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#D96B27]" />
                Buka Petunjuk {idx + 1} (-1 ★)
              </button>
            );
          })}
        </div>
      </div>

      {/* Completion Stamp Modal */}
      {completion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2C27]/70 p-4 backdrop-blur-xs">
          <div className="animate-stamp w-full max-w-md rounded-3xl border-4 border-[#5C3A21]/30 bg-[#FFFAF2] p-6 text-center shadow-2xl">
            <span className="inline-block rounded-full border-2 border-[#2E5E4E] bg-[#2E5E4E]/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2E5E4E]">
              Pos Berhasil Diselesaikan
            </span>

            <h2 className="mt-3 text-2xl font-extrabold text-[#2D2016]">
              Kerja Sama Luar Biasa!
            </h2>
            <p className="mt-1 text-sm text-[#655140]">
              Laporan untuk <strong>{mission.title}</strong> telah diterima Pos
              Induk dalam waktu <strong>{formatTime(elapsed)}</strong>.
            </p>

            {/* Stars */}
            <div className="my-4 flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`h-11 w-11 ${
                    completion.stars >= s
                      ? 'fill-[#F4C430] text-[#D99100]'
                      : 'fill-[#EFE5D7] text-[#D6C6B0]'
                  }`}
                />
              ))}
            </div>

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#D96B27]/12 px-4 py-1.5 text-sm font-extrabold text-[#B54E14]">
              +{completion.xp} Poin XP
            </div>

            {/* Newly unlocked badges */}
            {completion.newBadges.length > 0 && (
              <div className="mb-5 space-y-2 rounded-2xl border border-[#2E5E4E]/25 bg-[#F2F8F3] p-3 text-left">
                <p className="text-center text-xs font-extrabold uppercase tracking-wider text-[#2E5E4E]">
                  Lencana Digital Baru Diraih!
                </p>
                {completion.newBadges.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-xs"
                  >
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: b.color }}
                    >
                      <Award className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-[#2D2016]">
                        {b.title}
                      </p>
                      <p className="text-[11px] text-[#655140]">{b.subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-2">
              {nextMission && (
                <button
                  type="button"
                  onClick={() => onGoToMission(nextMission)}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2E5E4E] text-sm font-extrabold text-white shadow transition hover:bg-[#1F4236]"
                >
                  Lanjut ke Pos {nextMission.posNumber}: {nextMission.posName}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompletion(null);
                    setAnswer('');
                    setSelectedChoiceId(null);
                    setSelectedCompassId(null);
                    setWrongAttempts(0);
                    setHintsOpened([]);
                    setElapsed(0);
                    setFeedback(null);
                  }}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#5C3A21]/25 bg-white text-xs font-bold text-[#5C3A21] hover:bg-[#F5ECE0]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Ulangi
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="flex h-11 items-center justify-center rounded-xl bg-[#EADBC6] text-xs font-bold text-[#5C3A21] hover:bg-[#DECAB0]"
                >
                  Kembali ke Peta
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
