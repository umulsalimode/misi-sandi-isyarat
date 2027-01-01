import { useState, type FormEvent } from 'react';
import {
  Download,
  RefreshCcw,
  Save,
  Settings,
  Volume2,
  Wifi,
  WifiOff,
  Clock,
} from 'lucide-react';
import { GOLONGAN_LIST } from '../../data/missions';
import { soundEngine } from '../../lib/audio';
import type { AppSettings, GolonganId, UserProfile } from '../../types';

interface Props {
  profile: UserProfile;
  settings: AppSettings;
  isOffline: boolean;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onSaveProfile: (profile: UserProfile) => void;
  onSaveSettings: (settings: AppSettings) => void;
  onResetAll: () => void;
}

export function SettingsScreen({
  profile,
  settings,
  isOffline,
  canInstallPwa,
  onInstallPwa,
  onSaveProfile,
  onSaveSettings,
  onResetAll,
}: Props) {
  const [name, setName] = useState(profile.name);
  const [golongan, setGolongan] = useState<GolonganId>(profile.golongan);
  const [satuanName, setSatuanName] = useState(profile.satuanName);
  const [savedMsg, setSavedMsg] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedMeta = GOLONGAN_LIST.find((g) => g.id === golongan)!;

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    onSaveProfile({
      ...profile,
      name: name.trim(),
      golongan,
      satuanName: satuanName.trim() || `${selectedMeta.satuanLabel} Nusantara`,
    });
    setSavedMsg(true);
    window.setTimeout(() => setSavedMsg(false), 2200);
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 px-4 pt-5 pb-28">
      <div className="rounded-2xl border-2 border-[#5C3A21]/18 bg-[#FFFAF2] p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5C3A21] text-white">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#2D2016]">
                Pengaturan
              </h1>
              <p className="text-xs text-[#655140]">
                Identitas satuan, suara Morse, dan penyimpanan luring.
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              isOffline
                ? 'bg-[#D96B27]/15 text-[#A5460E]'
                : 'bg-[#2E5E4E]/12 text-[#2E5E4E]'
            }`}
          >
            {isOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
            {isOffline ? 'Mode Luring' : 'Siap Luring'}
          </span>
        </div>
      </div>

      {/* PWA Install card */}
      {canInstallPwa && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#2E5E4E]/30 bg-[#E6F1EC] p-4">
          <div>
            <h2 className="text-sm font-extrabold text-[#1F4236]">
              Pasang sebagai Aplikasi (PWA)
            </h2>
            <p className="text-xs text-[#2E5E4E]">
              Tambahkan ke layar utama agar dapat dibuka cepat tanpa internet.
            </p>
          </div>
          <button
            type="button"
            onClick={onInstallPwa}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#2E5E4E] px-3.5 py-2.5 text-xs font-bold text-white shadow hover:bg-[#1F4236]"
          >
            <Download className="h-4 w-4" />
            Pasang
          </button>
        </div>
      )}

      {/* Profile Editor */}
      <form
        onSubmit={handleProfileSave}
        className="space-y-3 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4"
      >
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#655140]">
          Profil Peserta Didik
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#2D2016]">
              Nama Panggilan
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#EADBC6] bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#2E5E4E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#2D2016]">
              Golongan Utama
            </label>
            <select
              value={golongan}
              onChange={(e) => setGolongan(e.target.value as GolonganId)}
              className="w-full rounded-xl border border-[#EADBC6] bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#2E5E4E]"
            >
              {GOLONGAN_LIST.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.satuanLabel})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#2D2016]">
            Nama {selectedMeta.satuanLabel}
          </label>
          <input
            type="text"
            value={satuanName}
            onChange={(e) => setSatuanName(e.target.value)}
            className="w-full rounded-xl border border-[#EADBC6] bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#2E5E4E]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E5E4E] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1F4236]"
        >
          <Save className="h-3.5 w-3.5" />
          {savedMsg ? 'Perubahan Tersimpan!' : 'Simpan Profil'}
        </button>
      </form>

      {/* Audio & Accessibility */}
      <div className="space-y-4 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFAF2] p-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#655140]">
          <Volume2 className="h-4 w-4 text-[#2E5E4E]" />
          Suara Morse &amp; Kenyamanan
        </div>

        <label className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#2D2016]">Aktifkan Suara</p>
            <p className="text-xs text-[#655140]">
              Nada peluit/telegraph Morse dan efek bunyi misi.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) =>
              onSaveSettings({ ...settings, soundEnabled: e.target.checked })
            }
            className="h-5 w-5 accent-[#2E5E4E]"
          />
        </label>

        <div>
          <div className="mb-1 flex items-center justify-between text-xs font-bold">
            <span className="text-[#2D2016]">Frekuensi Nada Morse</span>
            <span className="font-mono text-[#2E5E4E]">
              {settings.morseFrequency} Hz
            </span>
          </div>
          <input
            type="range"
            min={500}
            max={900}
            step={25}
            value={settings.morseFrequency}
            onChange={(e) =>
              onSaveSettings({
                ...settings,
                morseFrequency: Number(e.target.value),
              })
            }
            className="w-full accent-[#2E5E4E]"
          />
          <button
            type="button"
            onClick={() =>
              soundEngine.playTone(180, settings.morseFrequency, true)
            }
            className="mt-1 rounded-lg bg-[#EADBC6] px-2.5 py-1 text-[11px] font-bold text-[#5C3A21] hover:bg-[#DECAB0]"
          >
            Uji Nada
          </button>
        </div>

        <label className="flex items-center justify-between gap-3 border-t border-[#EADBC6] pt-3">
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D96B27]" />
            <div>
              <p className="text-sm font-bold text-[#2D2016]">
                Pengingat Istirahat Mata (30 menit)
              </p>
              <p className="text-xs text-[#655140]">
                Menampilkan imbauan singkat untuk mengistirahatkan mata saat bermain lama.
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.breakReminderEnabled}
            onChange={(e) =>
              onSaveSettings({
                ...settings,
                breakReminderEnabled: e.target.checked,
              })
            }
            className="h-5 w-5 accent-[#2E5E4E]"
          />
        </label>
      </div>

      {/* Reset Zone */}
      <div className="rounded-2xl border border-[#9E2A2B]/25 bg-[#FFFAF2] p-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#9E2A2B]">
          Atur Ulang Data Lokal
        </h2>
        <p className="mt-1 text-xs text-[#655140]">
          Menghapus seluruh progres pos, bintang, XP, lencana, dan profil pada perangkat ini.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[#9E2A2B]/40 px-3.5 py-2 text-xs font-bold text-[#9E2A2B] hover:bg-[#9E2A2B]/10"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            Atur Ulang Progres
          </button>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onResetAll}
              className="rounded-xl bg-[#9E2A2B] px-3.5 py-2 text-xs font-bold text-white"
            >
              Ya, Hapus Semua
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl bg-[#EADBC6] px-3.5 py-2 text-xs font-bold text-[#5C3A21]"
            >
              Batal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
