"use client";

import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SoldModal } from "@/components/admin/SoldModal";
import { useStore } from "@/context/StoreContext";
import { Product, ProductCategory } from "@/lib/types";
import { formatCompactRupiah } from "@/lib/utils";

export default function AdminProdukPage() {
  const { products, markProductSold, deleteProduct } = useStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"Semua" | ProductCategory>("Semua");
  const [soldTarget, setSoldTarget] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qNum = q.replace(/^0+/, "");
    return products.filter((p) => {
      if (filter !== "Semua" && p.category !== filter) return false;
      if (!q) return true;
      return (
        p.etalaseNumber.toLowerCase() === q ||
        p.etalaseNumber.replace(/^0+/, "") === qNum ||
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q)
      );
    });
  }, [products, search, filter]);

  return (
    <AdminShell>
      <header className="flex items-center justify-between">
        <h1 className="text-[24px] font-bold text-[#2F1922]">Produk</h1>
        <Link
          href="/admin/produk/baru"
          className="inline-flex h-[38px] items-center gap-1.5 rounded-full bg-[#E5638A] px-4 text-[12px] font-bold text-white hover:bg-[#C9486F]"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah</span>
        </Link>
      </header>

      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#73535F]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nomor atau kode produk..."
          className="h-[42px] w-full rounded-[12px] border border-[#F0CDD7] bg-white pl-10 pr-4 text-[13px] text-[#2F1922] placeholder:text-[#73535F] focus:border-[#E5638A] focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {(["Semua", "Rajut", "Jeans", "Kemeja & Kaos", "Cardigan"] as const).map(
          (cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`h-[32px] cursor-pointer rounded-full px-3.5 text-[11px] font-bold ${
                  active
                    ? "bg-[#E5638A] text-white"
                    : "bg-[#FADDE5] text-[#2F1922]"
                }`}
              >
                {cat}
              </button>
            );
          }
        )}
      </div>

      <div className="mt-5 space-y-3">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="rounded-[16px] border border-[#F0CDD7] bg-white p-3.5"
          >
            <div className="flex items-start gap-3">
              <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-[#FADDE5] text-[16px] font-bold text-[#2F1922]">
                {item.etalaseNumber}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-[#C9486F]">
                  {item.code}
                </p>
                <h2 className="truncate text-[14px] font-bold text-[#2F1922]">
                  {item.name}
                </h2>
                <p className="mt-0.5 text-[12px] text-[#73535F]">
                  Jual {formatCompactRupiah(item.price)} · Modal{" "}
                  {formatCompactRupiah(item.costPrice)}
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <Link
                href={`/admin/produk/baru?edit=${item.id}`}
                className="flex h-[32px] items-center justify-center rounded-full bg-[#F8ECE4] text-[11px] font-bold text-[#2F1922]"
              >
                Edit
              </Link>
              <button
                onClick={() => setSoldTarget(item)}
                className="h-[32px] cursor-pointer rounded-full bg-[#E5638A] text-[11px] font-bold text-white hover:bg-[#C9486F]"
              >
                Terjual
              </button>
              <button
                onClick={() => deleteProduct(item.id)}
                className="h-[32px] cursor-pointer rounded-full bg-[#FADDE5] text-[11px] font-bold text-[#C9486F]"
              >
                Hapus
              </button>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-[16px] border border-[#F0CDD7] bg-white p-8 text-center text-[13px] text-[#73535F]">
            Belum ada produk pada filter ini.
          </div>
        )}
      </div>

      <SoldModal
        product={soldTarget}
        onClose={() => setSoldTarget(null)}
        onConfirmSold={markProductSold}
        onDeleteOnly={deleteProduct}
      />
    </AdminShell>
  );
}
