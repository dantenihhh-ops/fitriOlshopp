"use client";

import { Download, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useStore } from "@/context/StoreContext";
import { ReportPeriod } from "@/lib/types";
import { formatCompactRupiah, formatRupiah } from "@/lib/utils";

const PERIOD_LABELS: { id: ReportPeriod; label: string }[] = [
  { id: "harian", label: "Harian" },
  { id: "mingguan", label: "Mingguan" },
  { id: "bulanan", label: "Bulanan" },
  { id: "tahunan", label: "Tahunan" },
];

export default function AdminLaporanPage() {
  const { sales, expenses, addExpense, deleteExpense } = useStore();
  const [period, setPeriod] = useState<ReportPeriod>("bulanan");
  const [search, setSearch] = useState("");
  const [showExpForm, setShowExpForm] = useState(false);
  const [expTitle, setExpTitle] = useState("");
  const [expAmount, setExpAmount] = useState("");

  const { filteredSales, filteredExpenses, omzet, modal, expTotal, netProfit } =
    useMemo(() => {
      const now = Date.now();
      const maxDays =
        period === "harian"
          ? 1
          : period === "mingguan"
            ? 7
            : period === "bulanan"
              ? 30
              : 365;
      const q = search.trim().toLowerCase();

      const fs = sales.filter((s) => {
        const age = (now - new Date(s.soldAt).getTime()) / (1000 * 60 * 60 * 24);
        if (age > maxDays) return false;
        if (!q) return true;
        return (
          s.code.toLowerCase().includes(q) ||
          s.etalaseNumber.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q)
        );
      });

      const fe = expenses.filter((e) => {
        const age = (now - new Date(e.date).getTime()) / (1000 * 60 * 60 * 24);
        return age <= maxDays;
      });

      const o = fs.reduce((sum, s) => sum + s.soldPrice, 0);
      const m = fs.reduce((sum, s) => sum + s.costPrice, 0);
      const ex = fe.reduce((sum, e) => sum + e.amount, 0);
      return {
        filteredSales: fs,
        filteredExpenses: fe,
        omzet: o,
        modal: m,
        expTotal: ex,
        netProfit: o - m - ex,
      };
    }, [sales, expenses, period, search]);

  const handleExportCsv = () => {
    const header = [
      "Tanggal",
      "Nomor",
      "Kode",
      "Nama Produk",
      "Kategori",
      "Harga Jual",
      "Harga Deal",
      "Modal",
      "Untung",
      "Catatan",
    ];
    const rows = filteredSales.map((s) => [
      s.soldAt.slice(0, 10),
      s.etalaseNumber,
      s.code,
      `"${s.name.replace(/"/g, '""')}"`,
      s.category,
      s.listedPrice,
      s.soldPrice,
      s.costPrice,
      s.profit,
      `"${(s.note ?? "").replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-fitri-olshop-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expTitle.trim() || !amt || amt <= 0) return;
    addExpense(expTitle, amt);
    setExpTitle("");
    setExpAmount("");
    setShowExpForm(false);
  };

  return (
    <AdminShell>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-extrabold text-[#2F1922] sm:text-[30px]">
          Laporan{" "}
          <span className="font-editorial font-bold italic text-[#E5638A]">
            Penjualan
          </span>
        </h1>
        <button
          onClick={handleExportCsv}
          className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-full bg-[#FADDE5] px-5 text-[13px] font-bold text-[#C9486F] hover:bg-[#F5C7D4]"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </header>

      <div className="mt-5 flex flex-wrap gap-2">
        {PERIOD_LABELS.map((tab) => {
          const active = period === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setPeriod(tab.id)}
              className={`h-[34px] cursor-pointer rounded-full px-5 text-[12px] font-bold ${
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

      {/* KPI Row */}
      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[20px] bg-[#E5638A] p-5">
          <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#FADDE5]">
            UNTUNG BERSIH
          </p>
          <p className="mt-2 text-[24px] font-extrabold text-white">
            {formatRupiah(netProfit)}
          </p>
          <p className="mt-1 text-[11px] font-bold text-[#FADDE5]">
            {filteredSales.length} pcs terjual
          </p>
        </div>
        <div className="rounded-[20px] border border-[#F0CDD7] bg-white p-5">
          <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#73535F]">
            OMZET
          </p>
          <p className="mt-2 text-[22px] font-extrabold text-[#2F1922]">
            {formatCompactRupiah(omzet)}
          </p>
        </div>
        <div className="rounded-[20px] border border-[#F0CDD7] bg-white p-5">
          <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#73535F]">
            MODAL BARANG
          </p>
          <p className="mt-2 text-[22px] font-extrabold text-[#2F1922]">
            {formatCompactRupiah(modal)}
          </p>
        </div>
        <div className="rounded-[20px] border border-[#F0CDD7] bg-white p-5">
          <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#73535F]">
            PENGELUARAN
          </p>
          <p className="mt-2 text-[22px] font-extrabold text-[#C9486F]">
            {formatCompactRupiah(expTotal)}
          </p>
        </div>
      </div>

      {/* 2-Column Content on Desktop */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Pengeluaran Umum */}
        <section className="rounded-[22px] border border-[#F0CDD7] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[12px] font-extrabold tracking-[0.08em] text-[#C9486F]">
              PENGELUARAN UMUM
            </h2>
            <button
              onClick={() => setShowExpForm((v) => !v)}
              className="inline-flex h-[30px] cursor-pointer items-center gap-1 rounded-full bg-[#F8ECE4] px-3.5 text-[11px] font-bold text-[#2F1922]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Catat</span>
            </button>
          </div>

          {showExpForm && (
            <form
              onSubmit={handleAddExpense}
              className="mt-3 flex flex-wrap gap-2 rounded-[14px] border border-[#F0CDD7] bg-[#FFF7F2] p-3"
            >
              <input
                type="text"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="Keperluan"
                className="h-[36px] min-w-[140px] flex-1 rounded-[10px] border border-[#F0CDD7] bg-white px-3 text-[12px] focus:border-[#E5638A] focus:outline-none"
              />
              <input
                type="number"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                placeholder="Rp"
                className="h-[36px] w-[100px] rounded-[10px] border border-[#F0CDD7] bg-white px-3 text-[12px] focus:border-[#E5638A] focus:outline-none"
              />
              <button
                type="submit"
                className="h-[36px] cursor-pointer rounded-[10px] bg-[#E5638A] px-4 text-[12px] font-bold text-white"
              >
                Simpan
              </button>
            </form>
          )}

          <div className="mt-3.5 space-y-2.5">
            {filteredExpenses.map((exp) => (
              <div
                key={exp.id}
                className="flex items-center justify-between gap-3 rounded-[14px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-[#2F1922]">
                    {exp.title}
                  </p>
                  <p className="text-[11px] text-[#73535F]">{exp.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-bold text-[#C9486F]">
                    -{formatCompactRupiah(exp.amount)}
                  </span>
                  <button
                    onClick={() => deleteExpense(exp.id)}
                    className="cursor-pointer text-[#73535F] hover:text-[#C9486F]"
                    aria-label="Hapus pengeluaran"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Riwayat Penjualan */}
        <section className="rounded-[22px] border border-[#F0CDD7] bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[12px] font-extrabold tracking-[0.08em] text-[#C9486F]">
              RIWAYAT PENJUALAN
            </h2>
            <div className="relative w-full sm:w-[240px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#73535F]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nomor atau kode..."
                className="h-[36px] w-full rounded-full border border-[#F0CDD7] bg-[#FFF7F2] pl-9 pr-3 text-[12px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {filteredSales.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 rounded-[14px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-[#2F1922]">
                    {s.code} · {s.name}
                  </p>
                  <p className="text-[11px] text-[#73535F]">
                    Deal {formatCompactRupiah(s.soldPrice)} · Modal{" "}
                    {formatCompactRupiah(s.costPrice)} · {s.soldAt.slice(0, 10)}
                  </p>
                </div>
                <span className="shrink-0 text-[14px] font-extrabold text-[#C9486F]">
                  +{formatCompactRupiah(s.profit)}
                </span>
              </div>
            ))}
            {filteredSales.length === 0 && (
              <div className="rounded-[14px] border border-[#F0CDD7] bg-[#FFF7F2] p-6 text-center text-[12px] text-[#73535F]">
                Belum ada transaksi pada periode ini.
              </div>
            )}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
