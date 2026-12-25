"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Product } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";

interface SoldModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirmSold: (productId: string, soldPrice: number, note?: string) => void;
  onDeleteOnly: (productId: string) => void;
}

export function SoldModal({
  product,
  onClose,
  onConfirmSold,
  onDeleteOnly,
}: SoldModalProps) {
  const [dealPrice, setDealPrice] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (product) {
      setDealPrice(String(product.price));
      setNote("");
    }
  }, [product]);

  const numericDeal = Math.max(0, Number(dealPrice) || 0);
  const profit = product ? numericDeal - product.costPrice : 0;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2F1922]/75 p-4 sm:items-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-[24px] border-2 border-[#E5638A] bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-bold text-[#2F1922]">
                Konfirmasi Terjual
              </h2>
              <button
                onClick={onClose}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-[#F8ECE4] text-[#2F1922]"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-[14px] bg-[#FADDE5] p-3.5">
              <p className="text-[11px] font-bold text-[#C9486F]">
                NO. {product.etalaseNumber} · {product.code}
              </p>
              <p className="mt-0.5 text-[15px] font-bold text-[#2F1922]">
                {product.name}
              </p>
            </div>

            <p className="mt-4 text-[12px] font-bold text-[#73535F]">
              Harga awal {formatRupiah(product.price)} · Modal{" "}
              {formatRupiah(product.costPrice)}
            </p>

            <div className="mt-4">
              <label className="block text-[13px] font-bold text-[#2F1922]">
                Harga deal terjual
              </label>
              <input
                type="number"
                min={0}
                value={dealPrice}
                onChange={(e) => setDealPrice(e.target.value)}
                className="mt-1.5 h-[48px] w-full rounded-[14px] border-2 border-[#E5638A] bg-[#FFF7F2] px-4 text-[18px] font-bold text-[#C9486F] focus:outline-none"
              />
            </div>

            <div className="mt-3">
              <label className="block text-[12px] font-bold text-[#73535F]">
                Catatan (opsional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Mis. COD Wono / Kirim J&T"
                className="mt-1 h-[40px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-3 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
              />
            </div>

            <div className="mt-4 rounded-[12px] bg-[#F8ECE4] px-4 py-3 text-[13px] font-bold text-[#2F1922]">
              Untung bersih:{" "}
              <span className={profit >= 0 ? "text-[#C9486F]" : "text-[#2F1922]"}>
                {profit >= 0 ? "+" : ""}
                {formatRupiah(profit)}
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                onClick={() => {
                  onConfirmSold(product.id, numericDeal, note);
                  onClose();
                }}
                className="h-[46px] w-full cursor-pointer rounded-full bg-[#E5638A] text-[14px] font-bold text-white hover:bg-[#C9486F]"
              >
                Simpan Terjual
              </button>
              <button
                onClick={() => {
                  onDeleteOnly(product.id);
                  onClose();
                }}
                className="h-[40px] w-full cursor-pointer rounded-full bg-[#F8ECE4] text-[13px] font-bold text-[#73535F] hover:text-[#2F1922]"
              >
                Hapus Saja (Batal / Salah Input)
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
