import { useEffect, useState } from 'react';
import { Award, BookOpen, Compass, Map as MapIcon, Settings, X } from 'lucide-react';
import { BadgesScreen } from './components/screens/BadgesScreen';
import { HandbookScreen } from './components/screens/HandbookScreen';
import { MapScreen } from './components/screens/MapScreen';
import { MissionScreen } from './components/screens/MissionScreen';
import { OnboardingScreen } from './components/screens/OnboardingScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { BADGES, getMissionsByGolongan } from './data/missions';
import { soundEngine } from './lib/audio';
import {
  computeUnlockedBadges,
  loadAppState,
  resetAppState,
  saveAppState,
} from './lib/storage';
import type {
  AppSettings,
  AppState,
  BadgeDef,
  GolonganId,
  HandbookSectionId,
  Mission,
  UserProfile,
} from './types';

type MainTab = 'map' | 'handbook' | 'badges' | 'settings';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<MainTab>('map');
  const [activeGolongan, setActiveGolongan] = useState<GolonganId>(
    () => loadAppState().profile?.golongan ?? 'penggalang'
  );
  const [activeMission, setActiveMission] = useState<Mission | null>(null);
  const [handbookTab, setHandbookTab] = useState<HandbookSectionId>('dasar');
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBreakNotice, setShowBreakNotice] = useState(false);

  // Persist state on change
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Network status
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Gentle 30-minute screen break reminder
  useEffect(() => {
    if (!state.profile || !state.settings.breakReminderEnabled) return;
    const timer = window.setTimeout(() => {
      setShowBreakNotice(true);
    }, 30 * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, [state.profile, state.settings.breakReminderEnabled]);

  const handleOnboardingComplete = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
    setActiveGolongan(profile.golongan);
    setActiveTab('map');
  };

  const handleCompleteMission = (result: {
    missionId: string;
    stars: number;
    elapsedSeconds: number;
    usedHint: boolean;
    xpReward: number;
  }): BadgeDef[] => {
    let newlyUnlockedDefs: BadgeDef[] = [];

    setState((prev) => {
      const existing = prev.progress[result.missionId];
      const nextProgress = {
        ...prev.progress,
        [result.missionId]: {
          completed: true,
          bestStars: Math.max(existing?.bestStars ?? 0, result.stars),
          bestSeconds: existing
            ? Math.min(existing.bestSeconds, result.elapsedSeconds)
            : result.elapsedSeconds,
          attempts: (existing?.attempts ?? 0) + 1,
          completedWithoutHint:
            Boolean(existing?.completedWithoutHint) || !result.usedHint,
          completedAt: new Date().toISOString(),
        },
      };

      const prevBadges = new Set(prev.unlockedBadges);
      const nextBadges = computeUnlockedBadges(nextProgress);
      newlyUnlockedDefs = BADGES.filter(
        (b) => nextBadges.includes(b.id) && !prevBadges.has(b.id)
      );

      // Full XP on first completion, small bonus XP on replay
      const earnedXp = existing?.completed
        ? Math.round(result.xpReward * 0.25)
        : result.xpReward;

      return {
        ...prev,
        progress: nextProgress,
        xp: prev.xp + earnedXp,
        unlockedBadges: nextBadges,
      };
    });

    return newlyUnlockedDefs;
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const handleSaveProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
    setActiveGolongan(profile.golongan);
  };

  const handleSaveSettings = (settings: AppSettings) => {
    setState((prev) => ({ ...prev, settings }));
  };

  const handleResetAll = () => {
    soundEngine.stopAll();
    const fresh = resetAppState();
    setState(fresh);
    setActiveMission(null);
    setActiveTab('map');
  };

  if (!state.profile) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  const nextMission = activeMission
    ? (() => {
        const list = getMissionsByGolongan(activeMission.golongan);
        const idx = list.findIndex((m) => m.id === activeMission.id);
        return idx >= 0 && idx + 1 < list.length ? list[idx + 1] : null;
      })()
    : null;

  const navItems: Array<{ id: MainTab; label: string; icon: typeof MapIcon }> = [
    { id: 'map', label: 'Peta', icon: MapIcon },
    { id: 'handbook', label: 'Buku Saku', icon: BookOpen },
    { id: 'badges', label: 'Penghargaan', icon: Award },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <div className="topo-bg flex min-h-dvh flex-col">
      {/* Compact Brand Header */}
      <header className="sticky top-0 z-30 border-b border-[#5C3A21]/15 bg-[#F5ECE0]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.stopAll();
              setActiveMission(null);
              setActiveTab('map');
            }}
            className="flex items-center gap-2 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2E5E4E] text-[#F4C430] shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-extrabold text-[#2D2016]">
                Misi Sandi &amp; Isyarat
              </span>
              <span className="block text-[10px] font-semibold text-[#655140]">
                Ekspedisi Digital Gerakan Pramuka
              </span>
            </div>
          </button>

          {activeMission && (
            <button
              type="button"
              onClick={() => {
                soundEngine.stopAll();
                setActiveMission(null);
              }}
              className="rounded-full bg-[#EADBC6] px-3 py-1 text-[11px] font-bold text-[#5C3A21] hover:bg-[#DECAB0]"
            >
              Keluar Misi
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeMission ? (
          <MissionScreen
            mission={activeMission}
            settings={state.settings}
            onBack={() => setActiveMission(null)}
            onOpenHandbook={(tab) => {
              soundEngine.stopAll();
              setHandbookTab(tab);
              setActiveMission(null);
              setActiveTab('handbook');
            }}
            onCompleteMission={handleCompleteMission}
            nextMission={nextMission}
            onGoToMission={(m) => {
              soundEngine.stopAll();
              setActiveMission(m);
            }}
          />
        ) : activeTab === 'map' ? (
          <MapScreen
            profile={state.profile}
            activeGolongan={activeGolongan}
            onChangeGolongan={setActiveGolongan}
            progress={state.progress}
            xp={state.xp}
            isOffline={isOffline}
            onStartMission={(mission) => {
              soundEngine.stopAll();
              setActiveMission(mission);
            }}
          />
        ) : activeTab === 'handbook' ? (
          <HandbookScreen
            activeTab={handbookTab}
            onTabChange={setHandbookTab}
            settings={state.settings}
          />
        ) : activeTab === 'badges' ? (
          <BadgesScreen
            profile={state.profile}
            progress={state.progress}
            unlockedBadges={state.unlockedBadges}
            xp={state.xp}
          />
        ) : (
          <SettingsScreen
            profile={state.profile}
            settings={state.settings}
            isOffline={isOffline}
            canInstallPwa={Boolean(installPrompt)}
            onInstallPwa={handleInstallPwa}
            onSaveProfile={handleSaveProfile}
            onSaveSettings={handleSaveSettings}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      {/* Gentle 30-minute break reminder toast */}
      {showBreakNotice && (
        <div className="fixed right-4 bottom-24 left-4 z-40 mx-auto max-w-md rounded-2xl border-2 border-[#D96B27]/40 bg-[#FFFAF2] p-3.5 shadow-lg">
          <div className="flex items-start justify-between gap-2">
            <div className="text-xs leading-relaxed text-[#4E3C2D]">
              <strong className="text-[#B54E14]">Pengingat Istirahat:</strong>{' '}
              Kakak/Adik telah bermain selama 30 menit. Luangkan waktu sejenak
              untuk mengistirahatkan mata dan minum air putih.
            </div>
            <button
              type="button"
              onClick={() => setShowBreakNotice(false)}
              className="rounded-lg p-1 text-[#655140] hover:bg-[#EADBC6]"
              aria-label="Tutup pengingat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <nav
        className="pb-safe fixed right-0 bottom-0 left-0 z-30 border-t border-[#5C3A21]/18 bg-[#FFFAF2]/95 px-2 pt-2 backdrop-blur-md"
        aria-label="Navigasi utama"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-4 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = !activeMission && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.stopAll();
                  setActiveMission(null);
                  setActiveTab(item.id);
                }}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 transition ${
                  active
                    ? 'bg-[#2E5E4E]/12 text-[#2E5E4E]'
                    : 'text-[#655140] hover:bg-[#EADBC6]/50'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
                <span className="mt-0.5 text-[11px] font-bold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
