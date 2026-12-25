"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Copy, MessageCircle, X, ZoomIn } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { buildProductWhatsAppUrl, formatRupiah } from "@/lib/utils";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const { products, settings } = useStore();
  const product = products.find((p) => p.id === params.id);

  const [activePhoto, setActivePhoto] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF7F2] px-5 text-center">
        <h1 className="text-[24px] font-bold text-[#2F1922]">
          Produk sudah tidak tersedia
        </h1>
        <p className="mt-2 text-[14px] text-[#73535F]">
          Mungkin produk ini sudah terjual atau dipindahkan.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-full bg-[#E5638A] px-6 py-2.5 text-[13px] font-bold text-white"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const currentPhoto = product.photos[activePhoto] ?? product.photos[0];
  const waUrl = buildProductWhatsAppUrl(
    settings.whatsapp,
    product,
    origin
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF7F2] pb-28 md:pb-16">
      <header className="border-b border-[#F0CDD7] bg-[#FFF7F2]">
        <div className="mx-auto flex h-[72px] max-w-[1040px] items-center justify-between px-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#F0CDD7] bg-white px-4 py-2 text-[13px] font-bold text-[#2F1922] hover:border-[#E5638A]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali</span>
          </Link>
          <button
            onClick={handleCopyLink}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#F0CDD7] bg-white px-4 py-2 text-[13px] font-bold text-[#C9486F] hover:border-[#E5638A]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Salin Link</span>
              </>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto mt-6 grid max-w-[1040px] grid-cols-1 gap-8 px-5 md:mt-10 md:grid-cols-12">
        {/* Gallery 1-4 Photos + Zoom */}
        <div className="md:col-span-6">
          <button
            onClick={() => setZoomOpen(true)}
            className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-[24px] border border-[#F0CDD7] bg-[#FADDE5]"
          >
            <img
              src={currentPhoto}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-[#2F1922]">
              <ZoomIn className="h-3.5 w-3.5 text-[#C9486F]" />
              <span>
                {activePhoto + 1} / {product.photos.length}
              </span>
            </span>
          </button>

          {product.photos.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {product.photos.map((photo, idx) => (
                <button
                  key={idx}
                  onClick={() => setActivePhoto(idx)}
                  className={`aspect-square cursor-pointer overflow-hidden rounded-[12px] border-2 bg-[#F8ECE4] ${
                    idx === activePhoto
                      ? "border-[#E5638A]"
                      : "border-[#F0CDD7]"
                  }`}
                >
                  <img
                    src={photo}
                    alt={`${product.name} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info Produk (Tanpa Kode Produk!) */}
        <div className="md:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E5638A] px-3.5 py-1 text-[12px] font-bold text-white">
              Nomor {product.etalaseNumber}
            </span>
            <span className="rounded-full bg-[#FADDE5] px-3.5 py-1 text-[12px] font-bold text-[#C9486F]">
              {product.category}
            </span>
          </div>

          <h1 className="mt-4 text-[28px] font-bold leading-[1.15] text-[#2F1922] md:text-[34px]">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-[28px] font-bold text-[#C9486F]">
              {formatRupiah(product.price)}
            </span>
            <span className="text-[13px] font-bold text-[#73535F]">
              Bisa nego via WhatsApp
            </span>
          </div>

          {/* Optional Details */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            {product.size && (
              <div className="rounded-[14px] border border-[#F0CDD7] bg-white p-4">
                <p className="text-[11px] font-bold text-[#73535F]">Size</p>
                <p className="mt-1 text-[15px] font-bold text-[#2F1922]">
                  {product.size}
                </p>
              </div>
            )}
            {(product.weightRange || product.heightRange) && (
              <div className="rounded-[14px] border border-[#F0CDD7] bg-white p-4">
                <p className="text-[11px] font-bold text-[#73535F]">BB / TB</p>
                <p className="mt-1 text-[14px] font-bold text-[#2F1922]">
                  {[product.weightRange, product.heightRange]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            )}
            {product.brand && (
              <div className="col-span-2 rounded-[14px] border border-[#F0CDD7] bg-white p-4">
                <p className="text-[11px] font-bold text-[#73535F]">Brand</p>
                <p className="mt-1 text-[15px] font-bold text-[#2F1922]">
                  {product.brand}
                </p>
              </div>
            )}
          </div>

          {product.description && (
            <div className="mt-6">
              <h2 className="text-[13px] font-bold text-[#2F1922]">Deskripsi</h2>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#73535F]">
                {product.description}
              </p>
            </div>
          )}

          <div className="mt-6 rounded-[14px] bg-[#FADDE5] p-4 text-[13px] text-[#2F1922]">
            COD khusus area sekitar <strong>Wono</strong>. Tersedia pengantaran
            via <strong>J&amp;T, POS, diantarkan,</strong> atau{" "}
            <strong>ambil di tempat</strong>.
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 hidden h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#E5638A] text-[15px] font-bold text-white transition-colors hover:bg-[#C9486F] md:inline-flex"
          >
            <MessageCircle className="h-5 w-5" />
            <span>Pesan via WhatsApp</span>
          </a>
        </div>
      </main>

      {/* Sticky Mobile CTA */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-[#F0CDD7] bg-[#FFF7F2] p-4 md:hidden">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#E5638A] text-[15px] font-bold text-white"
        >
          <MessageCircle className="h-5 w-5" />
          <span>Pesan via WhatsApp</span>
        </a>
      </div>

      {/* Fullscreen Zoom Modal (Solid dark overlay >= 0.7 opacity) */}
      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2F1922]/90 p-5"
          >
            <button
              onClick={() => setZoomOpen(false)}
              className="absolute right-5 top-5 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white text-[#2F1922]"
              aria-label="Tutup"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={currentPhoto}
              alt={product.name}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-full rounded-[16px] bg-white object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
