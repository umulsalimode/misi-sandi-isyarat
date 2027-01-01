import { useState, type FormEvent } from 'react';
import { Compass, ShieldCheck, ArrowRight } from 'lucide-react';
import { GOLONGAN_LIST } from '../../data/missions';
import type { GolonganId, UserProfile } from '../../types';

interface Props {
  onComplete: (profile: UserProfile) => void;
}

export function OnboardingScreen({ onComplete }: Props) {
  const [name, setName] = useState('');
  const [golongan, setGolongan] = useState<GolonganId>('penggalang');
  const [satuanName, setSatuanName] = useState('');
  const [error, setError] = useState('');

  const selectedMeta = GOLONGAN_LIST.find((g) => g.id === golongan)!;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setError('Mohon masukkan nama panggilan minimal 2 huruf.');
      return;
    }
    const defaultSatuan =
      satuanName.trim() || `${selectedMeta.satuanLabel} Nusantara`;

    onComplete({
      name: trimmedName,
      golongan,
      satuanName: defaultSatuan,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="topo-bg flex min-h-dvh flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        {/* Hero Brand Card */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#2E5E4E] text-[#F5ECE0] shadow-lg ring-4 ring-[#5C3A21]/20">
            <Compass className="h-11 w-11 text-[#F4C430]" strokeWidth={2.2} />
          </div>
          <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#5C3A21]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#5C3A21]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Ekspedisi Digital Gerakan Pramuka
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#2D2016]">
            Misi Sandi &amp; Isyarat
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#655140]">
            Salam Pramuka! Mari asah ketelitian dalam memecahkan sandi, isyarat,
            dan tanda jejak secara berjenjang langsung dari peramban.
          </p>
        </div>

        {/* Registration Form Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border-2 border-[#5C3A21]/20 bg-[#FFFAF2] p-5 shadow-md sm:p-6"
        >
          <div className="space-y-4">
            <div>
              <label
                htmlFor="nama"
                className="mb-1.5 block text-sm font-bold text-[#2D2016]"
              >
                Nama Panggilan Peserta Didik
              </label>
              <input
                id="nama"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                placeholder="Contoh: Bima, Sari, Dimas"
                className="w-full rounded-xl border-2 border-[#EADBC6] bg-white px-4 py-3 text-sm font-medium text-[#2D2016] placeholder-[#9B8570] outline-none transition focus:border-[#2E5E4E]"
                maxLength={28}
              />
            </div>

            <div>
              <span className="mb-2 block text-sm font-bold text-[#2D2016]">
                Pilih Golongan Kepramukaan
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {GOLONGAN_LIST.map((g) => {
                  const active = g.id === golongan;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGolongan(g.id)}
                      className={`flex flex-col items-start rounded-2xl border-2 p-3 text-left transition ${
                        active
                          ? 'border-[#2E5E4E] bg-[#2E5E4E]/8 shadow-xs'
                          : 'border-[#EADBC6] bg-white hover:border-[#C7B299]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="text-sm font-extrabold text-[#2D2016]">
                          {g.name}
                        </span>
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: g.accentColor }}
                        />
                      </div>
                      <span className="mt-0.5 text-[11px] font-semibold text-[#655140]">
                        {g.satuanLabel} · {g.ageRange}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[#655140]">
                {selectedMeta.tagline}
              </p>
            </div>

            <div>
              <label
                htmlFor="satuan"
                className="mb-1.5 block text-sm font-bold text-[#2D2016]"
              >
                Nama {selectedMeta.satuanLabel} ({selectedMeta.wadahLabel}){' '}
                <span className="font-normal text-[#87705B]">— opsional</span>
              </label>
              <input
                id="satuan"
                type="text"
                value={satuanName}
                onChange={(e) => setSatuanName(e.target.value)}
                placeholder={`Contoh: ${selectedMeta.satuanLabel} Rajawali`}
                className="w-full rounded-xl border-2 border-[#EADBC6] bg-white px-4 py-3 text-sm font-medium text-[#2D2016] placeholder-[#9B8570] outline-none transition focus:border-[#2E5E4E]"
                maxLength={32}
              />
            </div>

            {error && (
              <p className="rounded-xl bg-[#9E2A2B]/10 px-3 py-2 text-xs font-semibold text-[#9E2A2B]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#2E5E4E] text-sm font-extrabold text-white shadow-md transition hover:bg-[#1F4236] active:scale-[0.99]"
            >
              Mulai Ekspedisi Penjelajahan
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>

        <p className="mt-4 text-center text-xs text-[#7D6650]">
          Seluruh data tersimpan aman secara lokal di perangkat Anda dan dapat
          dimainkan tanpa koneksi internet.
        </p>
      </div>
    </div>
  );
}
