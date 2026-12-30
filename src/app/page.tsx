"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  SlidersHorizontal,
  Star,
  Store,
  Truck,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { CATEGORY_COVERS } from "@/lib/mock-data";
import { CATEGORIES, ProductCategory } from "@/lib/types";
import {
  buildGeneralWhatsAppUrl,
  buildProductWhatsAppUrl,
  formatRupiah,
  getProductSizeSummary,
} from "@/lib/utils";

type SortMode = "terbaru" | "harga-asc" | "harga-desc";

const INFO_ITEMS = [
  { icon: MapPin, title: "COD Area Wono", desc: "Khusus sekitaran Wono" },
  { icon: Truck, title: "Kirim J&T & POS", desc: "Luar area aman & rapi" },
  { icon: Store, title: "Antar / Ambil", desc: "Bisa langsung ke lokasi" },
  {
    icon: MessageCircle,
    title: "Nego via WhatsApp",
    desc: "Harga bisa dibicarakan",
  },
];

export default function HomePage() {
  const { products, testimonials, settings } = useStore();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<
    "Semua" | ProductCategory
  >("Semua");
  const [sortMode, setSortMode] = useState<SortMode>("terbaru");
  const [activeNav, setActiveNav] = useState<
    "katalog" | "kategori" | "info" | "jastip" | "testimoni"
  >("katalog");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const filterCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const c of [...CATEGORIES, ...products.map((p) => p.category)]) {
      const t = c.trim();
      if (t && !seen.has(t.toLowerCase())) {
        seen.add(t.toLowerCase());
        list.push(t);
      }
    }
    return list;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qNum = q.replace(/^0+/, "");

    const list = products.filter((p) => {
      if (
        activeCategory !== "Semua" &&
        p.category.toLowerCase() !== activeCategory.toLowerCase()
      ) {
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
    setActiveNav("katalog");
    document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToSection = (
    id: "katalog" | "kategori" | "info" | "jastip" | "testimoni"
  ) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const navClass = (
    id: "katalog" | "kategori" | "info" | "jastip" | "testimoni"
  ) =>
    `cursor-pointer pb-1 transition-colors ${
      activeNav === id
        ? "border-b-2 border-[#E5638A] font-bold text-[#E5638A]"
        : "border-b-2 border-transparent text-[#2F1922] hover:text-[#C9486F]"
    }`;

  return (
    <div className="min-h-screen bg-[#FFF7F2] text-[#2F1922]">
      {/* 1. Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#F0CDD7] bg-[#FFF7F2]">
        <div className="flex h-[72px] w-full items-center justify-between gap-3 px-4 sm:px-6 md:h-[80px] md:px-10 xl:px-14">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <img
              src="/logo.png"
              alt="Logo Fitri Olshop"
              className="h-9 w-9 shrink-0 rounded-[10px] object-contain sm:h-11 sm:w-11 sm:rounded-[12px]"
            />
            <span className="truncate font-editorial text-[19px] font-bold italic tracking-[-0.02em] text-[#E5638A] sm:text-[23px]">
              fitri olshop.
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-[14px] font-semibold md:flex">
            <button
              onClick={() => scrollToSection("katalog")}
              className={navClass("katalog")}
            >
              Katalog
            </button>
            <button
              onClick={() => scrollToSection("kategori")}
              className={navClass("kategori")}
            >
              Kategori
            </button>
            <button
              onClick={() => scrollToSection("info")}
              className={navClass("info")}
            >
              Cara Pesan
            </button>
            <button
              onClick={() => scrollToSection("jastip")}
              className={navClass("jastip")}
            >
              Jastip
            </button>
            {settings.showTestimonials && (
              <button
                onClick={() => scrollToSection("testimoni")}
                className={navClass("testimoni")}
              >
                Testimoni
              </button>
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[38px] items-center gap-1.5 rounded-full bg-[#E5638A] px-3.5 text-[12px] font-bold text-white transition-colors hover:bg-[#C9486F] sm:h-[42px] sm:gap-2 sm:px-5 sm:text-[13px]"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="sm:hidden">Chat WA</span>
              <span className="hidden sm:inline">Chat WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu navigasi"
              className="grid h-[38px] w-[38px] cursor-pointer place-items-center rounded-full border border-[#F0CDD7] bg-white text-[#2F1922] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <nav className="border-t border-[#F0CDD7] bg-[#FFF7F2] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1 text-[14px] font-bold">
              {(
                [
                  ["katalog", "Katalog"],
                  ["kategori", "Kategori"],
                  ["info", "Cara Pesan"],
                  ["jastip", "Jastip"],
                  ...(settings.showTestimonials
                    ? [["testimoni", "Testimoni"]]
                    : []),
                ] as ["katalog" | "kategori" | "info" | "jastip" | "testimoni", string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => scrollToSection(id)}
                  className={`w-full cursor-pointer rounded-[12px] px-3.5 py-2.5 text-left ${
                    activeNav === id
                      ? "bg-[#FADDE5] text-[#C9486F]"
                      : "text-[#2F1922]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="w-full px-4 pb-16 sm:px-6 md:px-10 md:pb-20 xl:px-14">
        {/* 2. Hero Banner (Warm, Soft, Editorial Pink & Cream) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="mt-5 grid grid-cols-1 gap-8 rounded-[24px] border border-[#F0CDD7] bg-[#FADDE5] p-6 sm:mt-7 sm:rounded-[32px] sm:p-8 md:p-12 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-14"
        >
          <div className="lg:col-span-6">
            <h1 className="text-[32px] font-extrabold leading-[1.08] tracking-[-0.035em] text-[#2F1922] sm:text-[42px] md:text-[56px]">
              Gaya thrift pilihan,
              <br />
              <span className="font-editorial font-bold italic text-[#C9486F]">
                harga bersahabat.
              </span>
            </h1>

            <p className="mt-4 max-w-[490px] text-[14px] leading-[1.65] text-[#73535F] sm:mt-5 sm:text-[16px]">
              Koleksi kemeja, kaos, rajut, cardigan, dan celana jeans siap
              pakai. Satu barang satu kesempatan, bisa dinegosiasikan langsung
              bersama admin.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-3.5">
              <button
                onClick={() => scrollToCatalog()}
                className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#E5638A] px-6 text-[13px] font-bold text-white transition-colors hover:bg-[#C9486F] sm:h-[48px] sm:px-7 sm:text-[14px]"
              >
                <span>Lihat Katalog</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#jastip"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("jastip");
                }}
                className="inline-flex h-[44px] items-center rounded-full border-2 border-[#E5638A] bg-white px-6 text-[13px] font-bold text-[#C9486F] transition-colors hover:bg-[#FFF7F2] sm:h-[48px] sm:px-7 sm:text-[14px]"
              >
                Titip Preloved
              </a>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-3 sm:gap-4 lg:col-span-6">
            <motion.button
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={() => scrollToCatalog("Rajut")}
              className="relative col-span-7 flex h-[216px] cursor-pointer items-center justify-center overflow-hidden rounded-[20px] border-2 border-white bg-[#FFF7F2] sm:h-[280px] sm:rounded-[26px] md:h-[360px]"
            >
              <img
                src="/koleksi/rajut.webp"
                alt="Koleksi Rajut Fitri Olshop"
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-3 left-3 rounded-full bg-[#E5638A] px-3 py-1 text-[11px] font-bold text-white sm:bottom-4 sm:left-4 sm:px-4 sm:py-1.5 sm:text-[12px]">
                Rajut
              </span>
            </motion.button>

            <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
              <motion.button
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                onClick={() => scrollToCatalog("Jeans")}
                className="relative flex h-[102px] cursor-pointer items-center justify-center overflow-hidden rounded-[18px] bg-[#F5C7D4] sm:h-[132px] sm:rounded-[24px] md:h-[172px]"
              >
                <img
                  src="/koleksi/jeans.webp"
                  alt="Koleksi Celana Jeans Fitri Olshop"
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#2F1922] sm:bottom-3 sm:left-3 sm:px-3.5 sm:py-1 sm:text-[11px]">
                  Jeans
                </span>
              </motion.button>

              <motion.button
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                onClick={() => scrollToCatalog("Kemeja & Kaos")}
                className="relative flex h-[102px] cursor-pointer items-center justify-center overflow-hidden rounded-[18px] border-2 border-[#F0CDD7] bg-white sm:h-[132px] sm:rounded-[24px] md:h-[172px]"
              >
                <img
                  src="/koleksi/kemeja.webp"
                  alt="Koleksi Kemeja & Kaos Fitri Olshop"
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#FADDE5] px-2.5 py-0.5 text-[10px] font-bold text-[#C9486F] sm:bottom-3 sm:left-3 sm:px-3.5 sm:py-1 sm:text-[11px]">
                  Kemeja
                </span>
              </motion.button>
            </div>
          </div>
        </motion.section>

        {/* 3. Info Strip with Soft Pink Icon Badges */}
        <section
          id="info"
          className="mt-7 grid scroll-mt-[104px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {INFO_ITEMS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-center gap-4 rounded-[22px] border border-[#F0CDD7] bg-white px-5 py-4"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[#FADDE5] text-[#C9486F]">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[14px] font-bold text-[#2F1922]">{title}</p>
                <p className="text-[12px] text-[#73535F]">{desc}</p>
              </div>
            </div>
          ))}
        </section>

        {/* 4. Pilih Kategori */}
        <section id="kategori" className="mt-16 scroll-mt-[104px]">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-[28px] font-extrabold text-[#2F1922]">
                Pilih{" "}
                <span className="font-editorial font-bold italic text-[#E5638A]">
                  Kategori
                </span>
              </h2>
            </div>
            <button
              onClick={() => scrollToCatalog("Semua")}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-bold text-[#C9486F] hover:text-[#2F1922]"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {CATEGORY_COVERS.map((cat) => (
              <motion.button
                key={cat.name}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                onClick={() => scrollToCatalog(cat.name)}
                className="group cursor-pointer overflow-hidden rounded-[24px] border border-[#F0CDD7] bg-white text-left transition-colors hover:border-[#E5638A]"
              >
                <div
                  className="flex h-[144px] items-center justify-center"
                  style={{ backgroundColor: cat.bg }}
                >
                  <span
                    className="font-editorial text-[19px] font-bold italic"
                    style={{ color: cat.text }}
                  >
                    {cat.name}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-5 sm:py-4">
                  <span className="truncate text-[13px] font-bold text-[#2F1922] sm:text-[15px]">
                    {cat.name}
                  </span>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#E5638A] text-white transition-colors group-hover:bg-[#C9486F] sm:h-8 sm:w-8">
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </section>

        {/* 5. Katalog Produk */}
        <section id="katalog" className="mt-16 scroll-mt-[104px]">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <h2 className="text-[28px] font-extrabold text-[#2F1922]">
              Katalog{" "}
              <span className="font-editorial font-bold italic text-[#E5638A]">
                Produk
              </span>
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 md:w-[280px] md:flex-none">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#73535F]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nomor, jenis, atau brand..."
                  className="h-[44px] w-full rounded-full border border-[#F0CDD7] bg-white pl-11 pr-4 text-[13px] font-medium text-[#2F1922] placeholder:text-[#73535F] focus:border-[#E5638A] focus:outline-none"
                />
              </div>
              <div className="relative">
                <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#73535F]" />
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="h-[44px] cursor-pointer rounded-full border border-[#F0CDD7] bg-white pl-10 pr-5 text-[13px] font-bold text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
                >
                  <option value="terbaru">Terbaru</option>
                  <option value="harga-asc">Harga Terendah</option>
                  <option value="harga-desc">Harga Tertinggi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Filter Chips (Dynamic — includes custom categories added by admin) */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            {["Semua", ...filterCategories].map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`h-[38px] cursor-pointer rounded-full px-5 text-[13px] font-bold transition-colors ${
                    active
                      ? "bg-[#E5638A] text-white"
                      : "border border-[#F0CDD7] bg-[#FADDE5] text-[#2F1922] hover:bg-[#F5C7D4]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Product Grid (No Product Code shown to customers!) */}
          {filteredProducts.length === 0 ? (
            <div className="mt-6 rounded-[24px] border border-[#F0CDD7] bg-white px-6 py-14 text-center">
              <p className="text-[16px] font-bold text-[#2F1922]">
                Produk belum ditemukan
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveCategory("Semua");
                }}
                className="mt-4 cursor-pointer rounded-full bg-[#FADDE5] px-6 py-2.5 text-[13px] font-bold text-[#C9486F]"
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
                  origin
                );
                return (
                  <motion.article
                    key={product.id}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="overflow-hidden rounded-[24px] border border-[#F0CDD7] bg-white transition-colors hover:border-[#E5638A]"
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
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-[#E5638A] px-3 py-1 text-[12px] font-extrabold text-white">
                        {product.etalaseNumber}
                      </span>
                    </Link>
                    <div className="p-4 md:p-5">
                      <Link href={`/produk/${product.id}`}>
                        <h3 className="truncate text-[16px] font-bold text-[#2F1922] hover:text-[#C9486F]">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="mt-1 truncate text-[12px] font-medium text-[#73535F]">
                        {getProductSizeSummary(product)}
                      </p>
                      <div className="mt-3 flex flex-col gap-2.5 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                        <span className="text-[15px] font-extrabold text-[#C9486F] sm:text-[16px] md:text-[17px]">
                          {formatRupiah(product.price)}
                        </span>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full rounded-full bg-[#E5638A] px-4 py-2 text-center text-[12px] font-bold text-white transition-colors hover:bg-[#C9486F] sm:w-auto"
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
        <section
          id="jastip"
          className="mt-16 grid scroll-mt-[104px] grid-cols-1 gap-6 md:grid-cols-2"
        >
          <div className="flex h-full flex-col items-start rounded-[28px] bg-[#E5638A] p-8 md:p-11">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#FADDE5]">
              JASA TITIP PRELOVED
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold leading-[1.16] text-white md:text-[32px]">
              Titipkan baju{" "}
              <span className="font-editorial font-bold italic text-[#FADDE5]">
                preloved
              </span>
              <br />
              kamu di Fitri Olshop.
            </h2>
            <p className="mt-3 max-w-[440px] text-[15px] leading-[1.6] text-[#FFF7F2]">
              {settings.jastipText}
            </p>
            <div className="mt-auto pt-7">
              <a
                href={jastipWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[44px] items-center gap-2 rounded-full bg-[#FFF7F2] px-7 text-[13px] font-bold text-[#C9486F] transition-colors hover:bg-white"
              >
                <span>Hubungi Admin</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="flex h-full flex-col items-start rounded-[28px] border border-[#F0CDD7] bg-[#FADDE5] p-8 md:p-11">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#C9486F]">
              TENTANG &amp; LOKASI
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold leading-[1.16] text-[#2F1922] md:text-[32px]">
              Area Sekitaran{" "}
              <span className="font-editorial font-bold italic text-[#C9486F]">
                Daerah Wono
              </span>
            </h2>
            <p className="mt-3 max-w-[480px] text-[15px] leading-[1.6] text-[#73535F]">
              {settings.aboutText}
            </p>
            <div className="mt-auto pt-7">
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[44px] items-center gap-2 rounded-full bg-white px-7 text-[13px] font-bold text-[#C9486F] transition-colors hover:bg-[#FFF7F2]"
              >
                <MapPin className="h-4 w-4" />
                <span>Buka Google Maps</span>
              </a>
            </div>
          </div>
        </section>

        {/* 7. Testimoni & Rating */}
        {settings.showTestimonials && (
          <section id="testimoni" className="mt-16 scroll-mt-[104px]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[28px] font-extrabold text-[#2F1922]">
                Testimoni{" "}
                <span className="font-editorial font-bold italic text-[#E5638A]">
                  Pembeli
                </span>
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FADDE5] px-4 py-2 text-[12px] font-bold text-[#C9486F]">
                <Star className="h-3.5 w-3.5 fill-[#C9486F]" />
                <span>Rating {settings.rating}</span>
              </span>
            </div>

            {visibleTestimonials.length === 0 ? (
              <div className="mt-6 rounded-[22px] border border-[#F0CDD7] bg-white px-6 py-12 text-center">
                <p className="text-[14px] font-bold text-[#73535F]">
                  Belum ada testimoni yang ditampilkan.
                </p>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
                {visibleTestimonials.map((item) => (
                  <div
                    key={item.id}
                    className="flex h-[176px] items-center justify-center overflow-hidden rounded-[22px] border border-[#F0CDD7] bg-white"
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.label}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-editorial text-[16px] italic text-[#73535F]">
                        {item.label}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* 8. Footer */}
      <footer className="border-t border-[#F0CDD7] bg-[#FADDE5]">
        <div className="flex w-full flex-col justify-between gap-6 px-5 py-12 md:flex-row md:items-center md:px-10 xl:px-14">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Logo Fitri Olshop"
                className="h-10 w-10 shrink-0 rounded-[12px] object-contain"
              />
              <span className="font-editorial text-[22px] font-bold italic text-[#C9486F]">
                fitri olshop.
              </span>
            </div>
            <p className="mt-2.5 text-[13px] font-medium text-[#73535F]">
              Pakaian thrift pilihan · {settings.address}
            </p>
          </div>
          <div className="text-left md:text-right">
            <div className="flex flex-wrap gap-5 text-[13px] font-bold text-[#2F1922] md:justify-end">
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
