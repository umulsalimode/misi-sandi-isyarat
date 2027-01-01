import { BADGES, getMissionsByGolongan, MISSIONS } from '../data/missions';
import type { AppSettings, AppState, MissionProgress } from '../types';

const STORAGE_KEY = 'misi-sandi-isyarat-state-v1';

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  morseFrequency: 700,
  defaultMorseSpeed: 1,
  breakReminderEnabled: true,
};

export function createInitialState(): AppState {
  return {
    profile: null,
    progress: {},
    xp: 0,
    unlockedBadges: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      profile: parsed.profile ?? null,
      progress: parsed.progress ?? {},
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function resetAppState(): AppState {
  const initial = createInitialState();
  saveAppState(initial);
  return initial;
}

export function computeUnlockedBadges(progress: Record<string, MissionProgress>): string[] {
  const unlocked: string[] = [];

  for (const badge of BADGES) {
    if (badge.category === 'golongan' && badge.golongan) {
      const list = getMissionsByGolongan(badge.golongan);
      if (list.length > 0 && list.every((m) => progress[m.id]?.completed)) {
        unlocked.push(badge.id);
      }
    }
  }

  const values = Object.values(progress);
  const noHintCount = values.filter((p) => p.completed && p.completedWithoutHint).length;
  const totalStars = values.reduce((acc, p) => acc + (p.bestStars ?? 0), 0);
  const totalCompleted = values.filter((p) => p.completed).length;

  if (noHintCount >= 3) unlocked.push('badge-tanpa-petunjuk');
  if (totalStars >= 15) unlocked.push('badge-bintang-15');
  if (totalCompleted >= MISSIONS.length) unlocked.push('badge-sempurna');

  return unlocked;
}

export function getTotalStars(progress: Record<string, MissionProgress>): number {
  return Object.values(progress).reduce((sum, p) => sum + (p.bestStars ?? 0), 0);
}
