import {
  Award,
  CheckCircle2,
  Lock,
  Play,
  Star,
  Sparkles,
  WifiOff,
  Flag,
} from 'lucide-react';
import { getMissionsByGolongan, GOLONGAN_LIST, GOLONGAN_MAP } from '../../data/missions';
import { getTotalStars } from '../../lib/storage';
import type { GolonganId, Mission, MissionProgress, UserProfile } from '../../types';

interface Props {
  profile: UserProfile;
  activeGolongan: GolonganId;
  onChangeGolongan: (g: GolonganId) => void;
  progress: Record<string, MissionProgress>;
  xp: number;
  isOffline: boolean;
  onStartMission: (mission: Mission) => void;
}

export function MapScreen({
  profile,
  activeGolongan,
  onChangeGolongan,
  progress,
  xp,
  isOffline,
  onStartMission,
}: Props) {
  const meta = GOLONGAN_MAP[activeGolongan];
  const missions = getMissionsByGolongan(activeGolongan);
  const completedCount = missions.filter((m) => progress[m.id]?.completed).length;
  const totalStarsAll = getTotalStars(progress);
  const maxStarsGolongan = missions.length * 3;
  const currentStarsGolongan = missions.reduce(
    (sum, m) => sum + (progress[m.id]?.bestStars ?? 0),
    0
  );

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 pt-5 pb-28">
      {/* Greeting & Profile Summary Card */}
      <div className="rounded-3xl border-2 border-[#5C3A21]/18 bg-[#2E5E4E] p-5 text-[#F5ECE0] shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B8D8CC]">
              Salam Pramuka, {GOLONGAN_MAP[profile.golongan].greeting}
            </p>
            <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight">
              {profile.name}
            </h1>
            <p className="mt-0.5 text-xs font-medium text-[#D6EAE2]">
              {profile.satuanName} · Golongan {GOLONGAN_MAP[profile.golongan].name}
            </p>
          </div>
          {isOffline && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-[#FFE5B4]">
              <WifiOff className="h-3.5 w-3.5" />
              Luring
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white/12 px-3 py-2.5">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#C8E0D6]">
              <Sparkles className="h-3.5 w-3.5 text-[#F4C430]" />
              Poin XP
            </div>
            <p className="mt-0.5 text-lg font-extrabold">{xp}</p>
          </div>
          <div className="rounded-2xl bg-white/12 px-3 py-2.5">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#C8E0D6]">
              <Star className="h-3.5 w-3.5 fill-[#F4C430] text-[#F4C430]" />
              Bintang
            </div>
            <p className="mt-0.5 text-lg font-extrabold">
              {totalStarsAll}
              <span className="text-xs font-semibold text-[#C8E0D6]">/48</span>
            </p>
          </div>
          <div className="rounded-2xl bg-white/12 px-3 py-2.5">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#C8E0D6]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#9EE493]" />
              Pos Selesai
            </div>
            <p className="mt-0.5 text-lg font-extrabold">
              {Object.values(progress).filter((p) => p.completed).length}
              <span className="text-xs font-semibold text-[#C8E0D6]">/16</span>
            </p>
          </div>
        </div>
      </div>

      {/* Golongan Selector Tabs */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#655140]">
            Pilih Jalur Golongan
          </h2>
          <span className="text-[11px] font-medium text-[#7F6852]">
            Dapat berpindah bebas
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {GOLONGAN_LIST.map((g) => {
            const isActive = g.id === activeGolongan;
            const gMissions = getMissionsByGolongan(g.id);
            const gDone = gMissions.filter((m) => progress[m.id]?.completed).length;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onChangeGolongan(g.id)}
                className={`flex flex-col items-center rounded-2xl border-2 px-2 py-2.5 text-center transition ${
                  isActive
                    ? 'border-[#2E5E4E] bg-[#FFFAF2] shadow-sm'
                    : 'border-[#EADBC6] bg-[#FAF3E8] hover:border-[#C7B299]'
                }`}
              >
                <span
                  className="mb-1 h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: g.accentColor }}
                />
                <span
                  className={`text-xs font-extrabold sm:text-sm ${
                    isActive ? 'text-[#2D2016]' : 'text-[#655140]'
                  }`}
                >
                  {g.name}
                </span>
                <span className="mt-0.5 text-[10px] font-bold text-[#7D6650]">
                  {gDone}/{gMissions.length} Pos
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Golongan Banner */}
      <div className="rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ backgroundColor: meta.accentColor }}
              />
              <h2 className="text-base font-extrabold text-[#2D2016]">
                Jalur {meta.name} — {meta.wadahLabel}
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#655140]">
              {meta.tagline}
            </p>
          </div>
          <div className="flex flex-col items-end shrink-0">
            <span className="text-xs font-extrabold text-[#2E5E4E]">
              {currentStarsGolongan}/{maxStarsGolongan} ★
            </span>
            <span className="text-[10px] font-semibold text-[#7F6852]">
              {completedCount}/{missions.length} tuntas
            </span>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#F5ECE0] px-3 py-2 text-xs font-semibold text-[#5C3A21]">
          <Award className="h-4 w-4 shrink-0 text-[#D96B27]" />
          <span>
            Penghargaan Jalur: <strong>{meta.badgeTitle}</strong>
          </span>
        </div>
      </div>

      {/* Winding Expedition Trail */}
      <div className="relative space-y-4">
        {/* Vertical dashed route line */}
        <div
          className="pointer-events-none absolute top-10 bottom-10 left-8 w-0.5 border-l-2 border-dashed border-[#5C3A21]/30"
          aria-hidden="true"
        />

        {missions.map((mission, idx) => {
          const mp = progress[mission.id];
          const isCompleted = Boolean(mp?.completed);
          const prevCompleted =
            idx === 0 || Boolean(progress[missions[idx - 1].id]?.completed);
          const isUnlocked = prevCompleted || isCompleted;

          return (
            <div key={mission.id} className="relative flex items-stretch gap-3.5">
              {/* Trail Node */}
              <div className="relative z-10 flex w-16 shrink-0 flex-col items-center justify-center">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 font-extrabold shadow-sm transition ${
                    isCompleted
                      ? 'border-[#2E5E4E] bg-[#2E5E4E] text-white'
                      : isUnlocked
                        ? 'border-[#D96B27] bg-[#D96B27] text-white ring-4 ring-[#D96B27]/20'
                        : 'border-[#CBB8A0] bg-[#EADBC6] text-[#7D6650]'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-6 w-6" />
                  ) : mission.isBoss ? (
                    <Flag className="h-5 w-5" />
                  ) : isUnlocked ? (
                    <span>{mission.posNumber}</span>
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </div>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[#655140]">
                  Pos {mission.posNumber}
                </span>
              </div>

              {/* Pos Card */}
              <button
                type="button"
                disabled={!isUnlocked}
                onClick={() => onStartMission(mission)}
                className={`group flex flex-1 flex-col justify-between rounded-2xl border-2 p-4 text-left transition ${
                  isUnlocked
                    ? isCompleted
                      ? 'border-[#2E5E4E]/30 bg-[#FFFAF2] hover:border-[#2E5E4E] hover:shadow-md'
                      : 'border-[#D96B27]/50 bg-[#FFFAF2] shadow-sm hover:border-[#D96B27] hover:shadow-md'
                    : 'cursor-not-allowed border-[#EADBC6] bg-[#EFE5D7]/70 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#5C3A21]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#5C3A21]">
                        {mission.cipherLabel}
                      </span>
                      {mission.isBoss && (
                        <span className="rounded-full bg-[#D96B27]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#B54E14]">
                          Pos Akhir
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-sm font-extrabold text-[#2D2016] sm:text-base">
                      {mission.title}
                    </h3>
                    <p className="text-xs font-medium text-[#655140]">
                      {mission.posName} · +{mission.xpReward} XP
                    </p>
                  </div>

                  {/* Star rating */}
                  <div className="flex shrink-0 items-center gap-0.5 pt-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${
                          (mp?.bestStars ?? 0) >= s
                            ? 'fill-[#F4C430] text-[#D99100]'
                            : 'text-[#D6C6B0]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2E5E4E]">
                    {isCompleted
                      ? 'Ulangi Misi'
                      : isUnlocked
                        ? 'Mulai Misi'
                        : 'Selesaikan Pos sebelumnya'}
                  </span>
                  {isUnlocked && (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2E5E4E] text-white transition group-hover:translate-x-0.5">
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </span>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
