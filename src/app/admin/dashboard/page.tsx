"use client";

import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SoldModal } from "@/components/admin/SoldModal";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES, Product, ReportPeriod } from "@/lib/types";
import { formatCompactRupiah, formatRupiah } from "@/lib/utils";

const PERIOD_LABELS: { id: ReportPeriod; label: string }[] = [
  { id: "harian", label: "Harian" },
  { id: "mingguan", label: "Mingguan" },
  { id: "bulanan", label: "Bulanan" },
  { id: "tahunan", label: "Tahunan" },
];

export default function AdminDashboardPage() {
  const { products, sales, expenses, markProductSold, deleteProduct } =
    useStore();
  const [period, setPeriod] = useState<ReportPeriod>("harian");
  const [search, setSearch] = useState("");
  const [soldTarget, setSoldTarget] = useState<Product | null>(null);

  const stats = useMemo(() => {
    const now = Date.now();
    const maxAgeDays =
      period === "harian"
        ? 1
        : period === "mingguan"
          ? 7
          : period === "bulanan"
            ? 30
            : 365;

    const filteredSales = sales.filter((s) => {
      const diff = (now - new Date(s.soldAt).getTime()) / (1000 * 60 * 60 * 24);
      return diff <= maxAgeDays;
    });
    const filteredExpenses = expenses.filter((e) => {
      const diff = (now - new Date(e.date).getTime()) / (1000 * 60 * 60 * 24);
      return diff <= maxAgeDays;
    });

    const omzet = filteredSales.reduce((sum, s) => sum + s.soldPrice, 0);
    const modal = filteredSales.reduce((sum, s) => sum + s.costPrice, 0);
    const exp = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    return {
      omzet,
      modal,
      exp,
      profit: omzet - modal - exp,
      count: filteredSales.length,
    };
  }, [sales, expenses, period]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qNum = q.replace(/^0+/, "");
    if (!q) return products;
    return products.filter(
      (p) =>
        p.etalaseNumber.toLowerCase() === q ||
        p.etalaseNumber.replace(/^0+/, "") === qNum ||
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, search]);

  const dynamicCategories = useMemo(() => {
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

  return (
    <AdminShell>
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold text-[#2F1922] sm:text-[30px]">
            Halo,{" "}
            <span className="font-editorial font-bold italic text-[#E5638A]">
              Fitri
            </span>
          </h1>
          <p className="text-[13px] text-[#73535F]">
            {products.length} produk aktif di katalog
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

      {/* Period Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {PERIOD_LABELS.map((tab) => {
          const active = period === tab.id;
          const dynamicCategories = useMemo(() => {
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

  return (
            <button
              key={tab.id}
              onClick={() => setPeriod(tab.id)}
              className={`h-[34px] cursor-pointer rounded-full px-5 text-[12px] font-bold transition-colors ${
                active
                  ? "bg-[#E5638A] text-white"
                  : "bg-[#FADDE5] text-[#2F1922] hover:bg-[#F5C7D4]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Responsive KPI Grid */}
      <div className="mt-5 grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-4">
        <div className="rounded-[20px] bg-[#E5638A] p-5">
          <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#FADDE5]">
            UNTUNG BERSIH
          </p>
          <p className="mt-2 text-[22px] font-extrabold text-white">
            {formatCompactRupiah(stats.profit)}
          </p>
          <p className="mt-1 text-[11px] text-[#FADDE5]">
            {stats.count} pcs terjual
          </p>
        </div>
        <div className="rounded-[20px] border border-[#F0CDD7] bg-white p-5">
          <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#73535F]">
            OMZET
          </p>
          <p className="mt-2 text-[20px] font-extrabold text-[#2F1922]">
            {formatCompactRupiah(stats.omzet)}
          </p>
          <p className="mt-1 text-[11px] text-[#73535F]">Total harga deal</p>
        </div>
        <div className="rounded-[20px] border border-[#F0CDD7] bg-white p-5">
          <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#73535F]">
            MODAL BARANG
          </p>
          <p className="mt-2 text-[20px] font-extrabold text-[#2F1922]">
            {formatCompactRupiah(stats.modal)}
          </p>
          <p className="mt-1 text-[11px] text-[#73535F]">
            Biaya lain {formatCompactRupiah(stats.exp)}
          </p>
        </div>
        <div className="rounded-[20px] border border-[#F0CDD7] bg-[#FADDE5] p-5">
          <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#C9486F]">
            PRODUK AKTIF
          </p>
          <p className="mt-2 text-[20px] font-extrabold text-[#2F1922]">
            {products.length} pcs
          </p>
          <p className="mt-1 text-[11px] text-[#73535F]">Siap dijual</p>
        </div>
      </div>

      {/* Search Nomor / Kode */}
      <div className="relative mt-6 max-w-[460px]">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#73535F]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nomor atau kode produk..."
          className="h-[44px] w-full rounded-full border border-[#F0CDD7] bg-white pl-11 pr-4 text-[13px] text-[#2F1922] placeholder:text-[#73535F] focus:border-[#E5638A] focus:outline-none"
        />
      </div>

      {/* Structured Area Kategori */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {dynamicCategories.map((category) => {
          const items = filteredProducts.filter(
            (p) => p.category.toLowerCase() === category.toLowerCase()
          );
          if (items.length === 0) return null;
          const dynamicCategories = useMemo(() => {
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

  return (
            <section
              key={category}
              className="rounded-[22px] border border-[#F0CDD7] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[12px] font-extrabold tracking-[0.08em] text-[#C9486F] uppercase">
                  Area {category}
                </h2>
                <span className="rounded-full bg-[#FADDE5] px-2.5 py-0.5 text-[11px] font-bold text-[#C9486F]">
                  {items.length} pcs
                </span>
              </div>

              <div className="mt-3.5 space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-[16px] border border-[#F0CDD7] bg-[#FFF7F2] p-3"
                  >
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[12px] bg-[#FADDE5] text-[15px] font-extrabold text-[#2F1922]">
                      {item.etalaseNumber}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-[#2F1922]">
                        {item.code} · {item.name}
                      </p>
                      <p className="text-[11px] text-[#73535F]">
                        Jual {formatRupiah(item.price)} · Modal{" "}
                        {formatRupiah(item.costPrice)}
                      </p>
                    </div>
                    <button
                      onClick={() => setSoldTarget(item)}
                      className="h-[34px] shrink-0 cursor-pointer rounded-full bg-[#E5638A] px-4 text-[11px] font-bold text-white transition-colors hover:bg-[#C9486F]"
                    >
                      Terjual
                    </button>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="mt-6 rounded-[18px] border border-[#F0CDD7] bg-white p-10 text-center text-[13px] font-medium text-[#73535F]">
          Tidak ada produk yang cocok.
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
