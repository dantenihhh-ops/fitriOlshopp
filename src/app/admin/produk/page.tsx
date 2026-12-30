"use client";

import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SoldModal } from "@/components/admin/SoldModal";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES, Product, ProductCategory } from "@/lib/types";
import { formatCompactRupiah } from "@/lib/utils";

export default function AdminProdukPage() {
  const { products, markProductSold, deleteProduct } = useStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"Semua" | ProductCategory>("Semua");
  const [soldTarget, setSoldTarget] = useState<Product | null>(null);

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qNum = q.replace(/^0+/, "");
    return products.filter((p) => {
      if (
        filter !== "Semua" &&
        p.category.toLowerCase() !== filter.toLowerCase()
      ) {
        return false;
      }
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
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold text-[#2F1922] sm:text-[30px]">
            Daftar{" "}
            <span className="font-editorial font-bold italic text-[#E5638A]">
              Produk
            </span>
          </h1>
          <p className="text-[13px] text-[#73535F]">
            {filtered.length} barang ditampilkan
          </p>
        </div>
        <Link
          href="/admin/produk/baru"
          className="inline-flex h-[42px] items-center gap-2 rounded-full bg-[#E5638A] px-5 text-[13px] font-bold text-white transition-colors hover:bg-[#C9486F]"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Produk</span>
        </Link>
      </header>

      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative md:w-[320px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#73535F]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor atau kode produk..."
            className="h-[42px] w-full rounded-full border border-[#F0CDD7] bg-white pl-11 pr-4 text-[13px] text-[#2F1922] placeholder:text-[#73535F] focus:border-[#E5638A] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {["Semua", ...filterCategories].map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`h-[34px] cursor-pointer rounded-full px-4 text-[12px] font-bold transition-colors ${
                  active
                    ? "bg-[#E5638A] text-white"
                    : "bg-[#FADDE5] text-[#2F1922] hover:bg-[#F5C7D4]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-[20px] border border-[#F0CDD7] bg-white p-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[14px] bg-[#FADDE5]">
                {item.photos[0] ? (
                  <img
                    src={item.photos[0]}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : null}
                <span className="absolute left-1 top-1 rounded-full bg-[#E5638A] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {item.etalaseNumber}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-extrabold text-[#C9486F]">
                  {item.code}
                </p>
                <h2 className="truncate text-[15px] font-bold text-[#2F1922]">
                  {item.name}
                </h2>
                <p className="mt-1 text-[12px] text-[#73535F]">
                  Jual {formatCompactRupiah(item.price)} · Modal{" "}
                  {formatCompactRupiah(item.costPrice)}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <Link
                href={`/admin/produk/baru?edit=${item.id}`}
                className="flex h-[34px] items-center justify-center rounded-full bg-[#F8ECE4] text-[12px] font-bold text-[#2F1922] hover:bg-[#FADDE5]"
              >
                Edit
              </Link>
              <button
                onClick={() => setSoldTarget(item)}
                className="h-[34px] cursor-pointer rounded-full bg-[#E5638A] text-[12px] font-bold text-white hover:bg-[#C9486F]"
              >
                Terjual
              </button>
              <button
                onClick={() => deleteProduct(item.id)}
                className="h-[34px] cursor-pointer rounded-full bg-[#FADDE5] text-[12px] font-bold text-[#C9486F] hover:bg-[#F5C7D4]"
              >
                Hapus
              </button>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-6 rounded-[18px] border border-[#F0CDD7] bg-white p-10 text-center text-[13px] text-[#73535F]">
          Belum ada produk pada filter ini.
        </div>
      )}

      <SoldModal
        product={soldTarget}
        onClose={() => setSoldTarget(null)}
        onConfirmSold={markProductSold}
        onDeleteOnly={deleteProduct}
      />
    </AdminShell>
  );
}
