export type GolonganId = 'siaga' | 'penggalang' | 'penegak' | 'pandega';

export type CipherType =
  | 'compass'
  | 'trail_mark'
  | 'angka'
  | 'balik'
  | 'an'
  | 'az'
  | 'semaphore'
  | 'morse'
  | 'rumput'
  | 'kotak1'
  | 'kotak2'
  | 'kotak3'
  | 'koordinat'
  | 'kimia'
  | 'jam'
  | 'chained';

export type InputMode = 'choice' | 'text' | 'compass';

export interface GolonganMeta {
  id: GolonganId;
  name: string;
  ageRange: string;
  satuanLabel: string; // Barung, Regu, Sangga, Reka
  wadahLabel: string; // Perindukan, Pasukan, Ambalan, Racana
  greeting: string; // Adik / Kakak
  mentorLabel: string; // Yanda & Bunda / Kakak Pembina
  badgeTitle: string;
  badgeDesc: string;
  accentColor: string;
  tagline: string;
}

export interface MissionChoice {
  id: string;
  label: string;
  sublabel?: string;
}

export interface MissionHint {
  type: 'table' | 'reveal';
  label: string;
  text: string;
  costStars: number;
}

export interface MissionStage {
  label: string;
  cipherType: Exclude<CipherType, 'chained'>;
  plainText: string;
  instruction: string;
  baseTime?: string; // for Sandi Jam
  timeStepMinutes?: number;
}

export interface Mission {
  id: string;
  golongan: GolonganId;
  posNumber: number; // 1..4
  posName: string;
  title: string;
  cipherType: CipherType;
  cipherLabel: string;
  inputMode: InputMode;
  storyBrief: string;
  taskPrompt: string;
  plainText: string; // source text encoded by cipher engine (or key for compass/trail_mark)
  acceptedAnswers: string[];
  choices?: MissionChoice[];
  correctChoiceId?: string;
  trailMarkId?: string;
  compassTargetId?: string;
  defaultWpm?: number;
  baseTime?: string; // Sandi Jam
  timeStepMinutes?: number;
  stages?: MissionStage[]; // For chained / multi-stage missions
  hints: [MissionHint, MissionHint];
  targetSeconds: number;
  xpReward: number;
  handbookTab: HandbookSectionId;
  isBoss?: boolean;
}

export type HandbookSectionId =
  | 'dasar'
  | 'morse'
  | 'semaphore'
  | 'rumput'
  | 'kotak'
  | 'koordinat'
  | 'kimia'
  | 'jam'
  | 'jejak';

export interface UserProfile {
  name: string;
  golongan: GolonganId;
  satuanName: string;
  createdAt: string;
}

export interface MissionProgress {
  completed: boolean;
  bestStars: number; // 0..3
  bestSeconds: number;
  attempts: number;
  completedWithoutHint: boolean;
  completedAt: string;
}

export interface AppSettings {
  soundEnabled: boolean;
  morseFrequency: number;
  defaultMorseSpeed: number; // 0.5, 0.75, 1, 1.25
  breakReminderEnabled: boolean;
}

export interface AppState {
  profile: UserProfile | null;
  progress: Record<string, MissionProgress>;
  xp: number;
  unlockedBadges: string[];
  settings: AppSettings;
}

export interface BadgeDef {
  id: string;
  title: string;
  subtitle: string;
  category: 'golongan' | 'prestasi';
  golongan?: GolonganId;
  color: string;
}
