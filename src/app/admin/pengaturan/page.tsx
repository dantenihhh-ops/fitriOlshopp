"use client";

import { useRouter } from "next/navigation";
import { Check, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useStore } from "@/context/StoreContext";
import { compressImageToWebP } from "@/lib/compress-image";

export default function AdminPengaturanPage() {
  const router = useRouter();
  const {
    settings,
    testimonials,
    updateSettings,
    toggleTestimonial,
    addTestimonial,
    deleteTestimonial,
    logoutAdmin,
  } = useStore();

  const [whatsapp, setWhatsapp] = useState(settings.whatsapp);
  const [address, setAddress] = useState(settings.address);
  const [mapsUrl, setMapsUrl] = useState(settings.mapsUrl);
  const [aboutText, setAboutText] = useState(settings.aboutText);
  const [jastipText, setJastipText] = useState(settings.jastipText);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateSettings({ whatsapp, address, mapsUrl, aboutText, jastipText });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const handleUploadTesti = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const compressed = await compressImageToWebP(file, 960, 0.82);
      addTestimonial(`Chat Testimoni ${testimonials.length + 1}`, compressed);
    } catch {
      // Ignore invalid image
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    router.replace("/admin");
  };

  return (
    <AdminShell>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-extrabold text-[#2F1922] sm:text-[30px]">
          Pengaturan{" "}
          <span className="font-editorial font-bold italic text-[#E5638A]">
            Toko
          </span>
        </h1>
        <button
          onClick={handleSave}
          className="inline-flex h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#E5638A] px-6 text-[13px] font-bold text-white hover:bg-[#C9486F]"
        >
          {saved ? (
            <>
              <Check className="h-4 w-4" />
              <span>Tersimpan</span>
            </>
          ) : (
            <span>Simpan Perubahan</span>
          )}
        </button>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Store Info */}
        <div className="space-y-4 rounded-[22px] border border-[#F0CDD7] bg-white p-5 lg:col-span-7">
          <div>
            <label className="block text-[12px] font-bold text-[#2F1922]">
              Nomor WhatsApp Admin
            </label>
            <input
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#2F1922]">
              Alamat Toko
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#2F1922]">
              Link Google Maps
            </label>
            <input
              type="url"
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#2F1922]">
              Teks About
            </label>
            <textarea
              rows={3}
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              className="mt-1.5 w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] p-3.5 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#2F1922]">
              Info Jasa Titip Preloved
            </label>
            <textarea
              rows={2}
              value={jastipText}
              onChange={(e) => setJastipText(e.target.value)}
              className="mt-1.5 w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] p-3.5 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>
        </div>

        {/* Testimonials & Logout */}
        <div className="space-y-4 lg:col-span-5">
          <section className="rounded-[22px] border border-[#F0CDD7] bg-[#FADDE5] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#2F1922]">
                Testimoni & Rating
              </h2>
              <button
                onClick={() =>
                  updateSettings({ showTestimonials: !settings.showTestimonials })
                }
                className={`h-[30px] cursor-pointer rounded-full px-4 text-[11px] font-bold ${
                  settings.showTestimonials
                    ? "bg-[#E5638A] text-white"
                    : "bg-white text-[#73535F]"
                }`}
              >
                {settings.showTestimonials ? "Tampil: ON" : "Tampil: OFF"}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className={`relative overflow-hidden rounded-[12px] border bg-white p-2 text-center ${
                    t.visible ? "border-[#E5638A]" : "border-[#F0CDD7] opacity-50"
                  }`}
                >
                  <div className="flex h-[58px] items-center justify-center overflow-hidden rounded-[8px] bg-[#F8ECE4]">
                    {t.imageUrl ? (
                      <img
                        src={t.imageUrl}
                        alt={t.label}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] font-bold text-[#73535F]">
                        {t.label}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <button
                      onClick={() => toggleTestimonial(t.id)}
                      className="flex-1 cursor-pointer rounded-full bg-[#FADDE5] py-0.5 text-[9px] font-bold text-[#C9486F]"
                    >
                      {t.visible ? "ON" : "OFF"}
                    </button>
                    <button
                      onClick={() => deleteTestimonial(t.id)}
                      className="cursor-pointer p-0.5 text-[#73535F] hover:text-[#C9486F]"
                      aria-label="Hapus testimoni"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}

              <label className="flex min-h-[92px] cursor-pointer flex-col items-center justify-center rounded-[12px] border border-dashed border-[#E5638A] bg-white text-[#C9486F] hover:bg-[#FFF7F2]">
                <Plus className="h-4 w-4" />
                <span className="mt-1 text-[10px] font-bold">Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadTesti}
                  className="hidden"
                />
              </label>
            </div>
          </section>

          <button
            onClick={handleLogout}
            className="h-[46px] w-full cursor-pointer rounded-full border border-[#F0CDD7] bg-white text-[13px] font-bold text-[#C9486F] hover:bg-[#FADDE5] lg:hidden"
          >
            Keluar Akun Admin
          </button>
        </div>
      </div>
    </AdminShell>
  );
}
