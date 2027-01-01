import { Award, Lock, ShieldAlert, Star, CheckCircle2 } from 'lucide-react';
import { BADGES, getMissionsByGolongan, GOLONGAN_LIST, MISSIONS } from '../../data/missions';
import { getTotalStars } from '../../lib/storage';
import type { MissionProgress, UserProfile } from '../../types';

interface Props {
  profile: UserProfile;
  progress: Record<string, MissionProgress>;
  unlockedBadges: string[];
  xp: number;
}

export function BadgesScreen({ profile, progress, unlockedBadges, xp }: Props) {
  const totalStars = getTotalStars(progress);
  const completedTotal = Object.values(progress).filter((p) => p.completed).length;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 pt-5 pb-28">
      <div className="rounded-2xl border-2 border-[#5C3A21]/18 bg-[#FFFAF2] p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D96B27] text-white shadow">
            <Award className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-[#2D2016]">
              Lencana Digital &amp; Progres
            </h1>
            <p className="text-xs text-[#655140]">
              {profile.name} · {profile.satuanName}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-[#F5ECE0] p-2.5">
            <p className="text-lg font-extrabold text-[#2E5E4E]">{xp}</p>
            <p className="text-[11px] font-semibold text-[#655140]">Total XP</p>
          </div>
          <div className="rounded-xl bg-[#F5ECE0] p-2.5">
            <p className="flex items-center justify-center gap-1 text-lg font-extrabold text-[#D99100]">
              <Star className="h-4 w-4 fill-[#F4C430] text-[#D99100]" />
              {totalStars}
            </p>
            <p className="text-[11px] font-semibold text-[#655140]">Bintang</p>
          </div>
          <div className="rounded-xl bg-[#F5ECE0] p-2.5">
            <p className="text-lg font-extrabold text-[#5C3A21]">
              {completedTotal}/{MISSIONS.length}
            </p>
            <p className="text-[11px] font-semibold text-[#655140]">Pos Tuntas</p>
          </div>
        </div>
      </div>

      {/* Official disclaimer note */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#D96B27]/30 bg-[#FFF4E8] p-3.5 text-xs leading-relaxed text-[#6E3C1A]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D96B27]" />
        <span>
          <strong>Catatan Resmi:</strong> Seluruh penghargaan pada halaman ini
          merupakan <strong>Lencana Digital / Penghargaan Permainan</strong> untuk
          motivasi belajar, bukan pengganti Tanda Kecakapan Khusus (TKK) resmi
          yang ditetapkan oleh Kwartir Nasional maupun gugus depan.
        </span>
      </div>

      {/* Progress per Golongan */}
      <div className="rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#655140]">
          Rekap Progres per Golongan
        </h2>
        {GOLONGAN_LIST.map((g) => {
          const list = getMissionsByGolongan(g.id);
          const done = list.filter((m) => progress[m.id]?.completed).length;
          const pct = Math.round((done / list.length) * 100);
          return (
            <div key={g.id}>
              <div className="mb-1 flex items-center justify-between text-xs font-bold">
                <span className="text-[#2D2016]">
                  {g.name} ({g.wadahLabel})
                </span>
                <span className="text-[#655140]">
                  {done}/{list.length} Pos ({pct}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EADBC6]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: g.accentColor }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Badge Gallery */}
      <div>
        <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#655140]">
          Koleksi Lencana Digital ({unlockedBadges.length}/{BADGES.length})
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {BADGES.map((badge) => {
            const isUnlocked = unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 transition ${
                  isUnlocked
                    ? 'border-[#2E5E4E]/30 bg-[#FFFAF2] shadow-xs'
                    : 'border-[#EADBC6] bg-[#EFE5D7]/60 opacity-70'
                }`}
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs ${
                    isUnlocked ? '' : 'bg-[#B4A28F]'
                  }`}
                  style={isUnlocked ? { backgroundColor: badge.color } : undefined}
                >
                  {isUnlocked ? (
                    <CheckCircle2 className="h-6 w-6" />
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#2D2016]">
                    {badge.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#655140]">
                    {badge.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
