"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, MessageCircle, Search, SlidersHorizontal, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { CATEGORY_COVERS } from "@/lib/mock-data";
import { ProductCategory } from "@/lib/types";
import {
  buildGeneralWhatsAppUrl,
  buildProductWhatsAppUrl,
  formatRupiah,
  getProductSizeSummary,
} from "@/lib/utils";

type SortMode = "terbaru" | "harga-asc" | "harga-desc";

export default function HomePage() {
  const { products, testimonials, settings } = useStore();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<"Semua" | ProductCategory>("Semua");
  const [sortMode, setSortMode] = useState<SortMode>("terbaru");

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qNum = q.replace(/^0+/, "");

    const list = products.filter((p) => {
      if (activeCategory !== "Semua" && p.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const numMatch =
        p.etalaseNumber.toLowerCase() === q ||
        p.etalaseNumber.replace(/^0+/, "") === qNum;
      return (
        numMatch ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.brand?.toLowerCase().includes(q) ?? false) ||
        p.code.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === "harga-asc") return a.price - b.price;
      if (sortMode === "harga-desc") return b.price - a.price;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [products, search, activeCategory, sortMode]);

  const visibleTestimonials = testimonials.filter((t) => t.visible);

  const generalWaUrl = buildGeneralWhatsAppUrl(
    settings.whatsapp,
    "Halo admin Fitri Olshop, saya ingin bertanya tentang produk."
  );

  const jastipWaUrl = buildGeneralWhatsAppUrl(
    settings.whatsapp,
    "Halo admin Fitri Olshop, saya ingin bertanya tentang Jasa Titip Preloved."
  );

  const scrollToCatalog = (cat?: "Semua" | ProductCategory) => {
    if (cat) setActiveCategory(cat);
    document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#FFF7F2] text-[#2F1922]">
      {/* 1. Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#F0CDD7] bg-[#FFF7F2]">
        <div className="flex h-[76px] w-full items-center justify-between px-5 md:px-10 xl:px-14">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Logo Fitri Olshop"
              className="h-10 w-10 shrink-0 rounded-[10px] object-contain"
            />
            <span className="text-[18px] font-bold tracking-[-0.02em] text-[#E5638A]">
              fitri olshop
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-[13px] font-bold md:flex">
            <button
              onClick={() => scrollToCatalog()}
              className="border-b-2 border-[#E5638A] pb-1 text-[#E5638A] cursor-pointer"
            >
              Katalog
            </button>
            <a href="#kategori" className="text-[#2F1922] hover:text-[#C9486F] transition-colors">
              Kategori
            </a>
            <a href="#info" className="text-[#2F1922] hover:text-[#C9486F] transition-colors">
              Cara Pesan
            </a>
            <a href="#jastip" className="text-[#2F1922] hover:text-[#C9486F] transition-colors">
              Jastip
            </a>
            {settings.showTestimonials && (
              <a href="#testimoni" className="text-[#2F1922] hover:text-[#C9486F] transition-colors">
                Testimoni
              </a>
            )}
          </nav>

          <a
            href={generalWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[38px] items-center gap-2 rounded-full bg-[#E5638A] px-5 text-[13px] font-bold text-white transition-colors hover:bg-[#C9486F]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Chat WhatsApp</span>
          </a>
        </div>
      </header>

      <main className="w-full px-5 md:px-10 xl:px-14">
        {/* 2. Rounded Pink Hero Banner */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="mt-7 grid grid-cols-1 gap-8 rounded-[28px] border border-[#F0CDD7] bg-[#FADDE5] p-8 md:p-12 lg:grid-cols-12 lg:items-center"
        >
          <div className="lg:col-span-6">
            <span className="inline-block rounded-full bg-white px-4 py-1.5 text-[11px] font-bold tracking-[0.08em] text-[#C9486F]">
              THRIFT PILIHAN · WONO
            </span>
            <h1 className="mt-5 text-[38px] font-bold leading-[1.08] tracking-[-0.03em] text-[#2F1922] md:text-[50px]">
              Gaya thrift pilihan,
              <br />
              <span className="text-[#C9486F]">harga bersahabat.</span>
            </h1>
            <p className="mt-4 max-w-[460px] text-[15px] leading-[1.6] text-[#73535F]">
              Kemeja, kaos, rajut, cardigan, dan celana jeans siap pakai —
              harga bisa dinegosiasikan langsung bersama admin.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={() => scrollToCatalog()}
                className="h-[44px] cursor-pointer rounded-full bg-[#E5638A] px-7 text-[14px] font-bold text-white transition-colors hover:bg-[#C9486F]"
              >
                Lihat Katalog
              </button>
              <a
                href="#jastip"
                className="inline-flex h-[44px] items-center rounded-full border-2 border-[#E5638A] bg-white px-6 text-[14px] font-bold text-[#C9486F] transition-colors hover:bg-[#FFF7F2]"
              >
                Titip Preloved
              </a>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 lg:col-span-6">
            <button
              onClick={() => scrollToCatalog("Rajut")}
              className="relative col-span-7 flex h-[280px] cursor-pointer items-center justify-center rounded-[20px] border border-[#F0CDD7] bg-white p-4 text-center transition-colors hover:bg-[#FFF7F2] md:h-[340px]"
            >
              <span className="text-[13px] font-bold text-[#73535F]">Foto Utama</span>
              <span className="absolute bottom-4 left-4 rounded-full bg-[#FADDE5] px-3.5 py-1 text-[12px] font-bold text-[#2F1922]">
                Rajut
              </span>
            </button>
            <div className="col-span-5 flex flex-col gap-4">
              <button
                onClick={() => scrollToCatalog("Jeans")}
                className="relative flex h-[132px] cursor-pointer items-center justify-center rounded-[20px] bg-[#F5C7D4] transition-opacity hover:opacity-95 md:h-[162px]"
              >
                <span className="text-[12px] font-bold text-[#2F1922]">Foto Koleksi</span>
                <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#2F1922]">
                  Jeans
                </span>
              </button>
              <button
                onClick={() => scrollToCatalog("Kemeja & Kaos")}
                className="relative flex h-[132px] cursor-pointer items-center justify-center rounded-[20px] border border-[#F0CDD7] bg-[#FFF7F2] transition-colors hover:bg-white md:h-[162px]"
              >
                <span className="text-[12px] font-bold text-[#73535F]">Foto Koleksi</span>
                <span className="absolute bottom-3 left-3 rounded-full bg-[#FADDE5] px-3 py-1 text-[11px] font-bold text-[#2F1922]">
                  Kemeja
                </span>
              </button>
            </div>
          </div>
        </motion.section>

        {/* 3. Info Strip (4 Columns) */}
        <section
          id="info"
          className="mt-7 grid grid-cols-2 divide-y divide-[#F0CDD7] rounded-[18px] border border-[#F0CDD7] bg-white md:grid-cols-4 md:divide-x md:divide-y-0"
        >
          {[
            ["COD Area Wono", "Khusus sekitaran Wono"],
            ["Kirim J&T & POS", "Luar area aman & rapi"],
            ["Antar / Ambil", "Bisa langsung ke lokasi"],
            ["Nego via WhatsApp", "Harga bisa dibicarakan"],
          ].map(([title, desc]) => (
            <div key={title} className="px-5 py-5 text-center">
              <p className="text-[14px] font-bold text-[#2F1922]">{title}</p>
              <p className="mt-0.5 text-[12px] text-[#73535F]">{desc}</p>
            </div>
          ))}
        </section>

        {/* 4. Pilih Kategori */}
        <section id="kategori" className="mt-14">
          <div className="flex items-center justify-between">
            <h2 className="text-[24px] font-bold text-[#2F1922]">Pilih Kategori</h2>
            <button
              onClick={() => scrollToCatalog("Semua")}
              className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-bold text-[#C9486F] hover:text-[#2F1922]"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {CATEGORY_COVERS.map((cat) => (
              <button
                key={cat.name}
                onClick={() => scrollToCatalog(cat.name)}
                className="group cursor-pointer overflow-hidden rounded-[18px] border border-[#F0CDD7] bg-white text-left transition-colors hover:border-[#E5638A]"
              >
                <div
                  className="flex h-[128px] items-center justify-center"
                  style={{ backgroundColor: cat.bg }}
                >
                  <span
                    className="text-[13px] font-bold"
                    style={{ color: cat.text }}
                  >
                    {cat.name}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3.5">
                  <span className="text-[14px] font-bold text-[#2F1922]">
                    {cat.name}
                  </span>
                  <span className="text-[12px] font-bold text-[#C9486F]">
                    Lihat →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 5. Katalog Produk */}
        <section id="katalog" className="mt-14">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <h2 className="text-[24px] font-bold text-[#2F1922]">
              Katalog Produk
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 md:w-[264px] md:flex-none">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#73535F]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nomor, jenis, atau brand..."
                  className="h-[40px] w-full rounded-[10px] border border-[#F0CDD7] bg-white pl-10 pr-3 text-[13px] text-[#2F1922] placeholder:text-[#73535F] focus:border-[#E5638A] focus:outline-none"
                />
              </div>
              <div className="relative">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#73535F]" />
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="h-[40px] cursor-pointer rounded-[10px] border border-[#F0CDD7] bg-white pl-9 pr-4 text-[13px] font-bold text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
                >
                  <option value="terbaru">Terbaru</option>
                  <option value="harga-asc">Harga Terendah</option>
                  <option value="harga-desc">Harga Tertinggi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Filter Chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            {(["Semua", "Rajut", "Jeans", "Kemeja & Kaos", "Cardigan"] as const).map(
              (cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`h-[34px] cursor-pointer rounded-full px-4 text-[12px] font-bold transition-colors ${
                      active
                        ? "bg-[#E5638A] text-white"
                        : "bg-[#FADDE5] text-[#2F1922] hover:bg-[#F5C7D4]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              }
            )}
          </div>

          {/* Product Grid (No Product Code shown to customers!) */}
          {filteredProducts.length === 0 ? (
            <div className="mt-6 rounded-[18px] border border-[#F0CDD7] bg-white px-6 py-12 text-center">
              <p className="text-[15px] font-bold text-[#2F1922]">
                Produk belum ditemukan
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveCategory("Semua");
                }}
                className="mt-3 cursor-pointer rounded-full bg-[#FADDE5] px-5 py-2 text-[12px] font-bold text-[#C9486F]"
              >
                Tampilkan Semua
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {filteredProducts.map((product) => {
                const waUrl = buildProductWhatsAppUrl(
                  settings.whatsapp,
                  product,
                  typeof window !== "undefined" ? window.location.origin : ""
                );
                return (
                  <motion.article
                    key={product.id}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="overflow-hidden rounded-[18px] border border-[#F0CDD7] bg-white"
                  >
                    <Link
                      href={`/produk/${product.id}`}
                      className="relative block aspect-square w-full overflow-hidden bg-[#F8ECE4]"
                    >
                      <img
                        src={product.photos[0]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-[#E5638A] px-2.5 py-1 text-[12px] font-bold text-white">
                        {product.etalaseNumber}
                      </span>
                    </Link>
                    <div className="p-4">
                      <Link href={`/produk/${product.id}`}>
                        <h3 className="truncate text-[15px] font-bold text-[#2F1922] hover:text-[#C9486F]">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="mt-1 truncate text-[12px] text-[#73535F]">
                        {getProductSizeSummary(product)}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span className="text-[15px] font-bold text-[#C9486F] md:text-[16px]">
                          {formatRupiah(product.price)}
                        </span>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full bg-[#E5638A] px-4 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-[#C9486F]"
                        >
                          Pesan
                        </a>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* 6. Dual Feature Banners */}
        <section id="jastip" className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[24px] bg-[#E5638A] p-8 md:p-9">
            <p className="text-[11px] font-bold tracking-[0.12em] text-[#FADDE5]">
              JASA TITIP PRELOVED
            </p>
            <h2 className="mt-2.5 text-[24px] font-bold leading-[1.2] text-white md:text-[26px]">
              Titipkan baju preloved
              <br />
              kamu di Fitri Olshop.
            </h2>
            <p className="mt-3 max-w-[420px] text-[14px] text-[#FFF7F2]">
              {settings.jastipText}
            </p>
            <a
              href={jastipWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-[40px] items-center rounded-full bg-[#FFF7F2] px-6 text-[13px] font-bold text-[#C9486F] transition-colors hover:bg-white"
            >
              Hubungi Admin
            </a>
          </div>

          <div className="rounded-[24px] border border-[#F0CDD7] bg-[#FADDE5] p-8 md:p-9">
            <p className="text-[11px] font-bold tracking-[0.12em] text-[#C9486F]">
              TENTANG & LOKASI
            </p>
            <h2 className="mt-2.5 text-[24px] font-bold leading-[1.2] text-[#2F1922] md:text-[26px]">
              {settings.address}
            </h2>
            <p className="mt-3 max-w-[460px] text-[14px] leading-[1.55] text-[#73535F]">
              {settings.aboutText}
            </p>
            <a
              href={settings.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-[40px] items-center gap-2 rounded-full bg-white px-6 text-[13px] font-bold text-[#C9486F] transition-colors hover:bg-[#FFF7F2]"
            >
              <MapPin className="h-4 w-4" />
              <span>Buka Google Maps</span>
            </a>
          </div>
        </section>

        {/* 7. Testimoni & Rating */}
        {settings.showTestimonials && visibleTestimonials.length > 0 && (
          <section id="testimoni" className="mt-14 pb-16">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[24px] font-bold text-[#2F1922]">
                Testimoni Pembeli
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FADDE5] px-4 py-1.5 text-[12px] font-bold text-[#C9486F]">
                <Star className="h-3.5 w-3.5 fill-[#C9486F]" />
                <span>Rating {settings.rating}</span>
              </span>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
              {visibleTestimonials.map((item) => (
                <div
                  key={item.id}
                  className="flex h-[156px] items-center justify-center overflow-hidden rounded-[16px] border border-[#F0CDD7] bg-white"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.label}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[13px] font-bold text-[#73535F]">
                      {item.label}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* 8. Footer */}
      <footer className="border-t border-[#F0CDD7] bg-[#FADDE5]">
        <div className="flex w-full flex-col justify-between gap-6 px-5 py-10 md:flex-row md:items-center md:px-10 xl:px-14">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Logo Fitri Olshop"
                className="h-10 w-10 shrink-0 rounded-[10px] object-contain"
              />
              <span className="text-[18px] font-bold text-[#C9486F]">
                fitri olshop
              </span>
            </div>
            <p className="mt-2.5 text-[13px] text-[#73535F]">
              Pakaian thrift pilihan · {settings.address}
            </p>
          </div>
          <div className="text-left md:text-right">
            <div className="flex flex-wrap gap-4 text-[13px] font-bold text-[#2F1922] md:justify-end">
              <a href="#katalog" className="hover:text-[#C9486F]">
                Katalog
              </a>
              <a href="#kategori" className="hover:text-[#C9486F]">
                Kategori
              </a>
              <a href="#jastip" className="hover:text-[#C9486F]">
                Jastip
              </a>
              {settings.showTestimonials && (
                <a href="#testimoni" className="hover:text-[#C9486F]">
                  Testimoni
                </a>
              )}
            </div>
            <p className="mt-2.5 text-[13px] text-[#73535F]">
              © 2026 Fitri Olshop
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
