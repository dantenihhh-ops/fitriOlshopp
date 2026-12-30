"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Download,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES, ProductCategory, ReportPeriod } from "@/lib/types";
import { formatCompactRupiah, formatRupiah } from "@/lib/utils";

const PERIOD_LABELS: { id: ReportPeriod; label: string }[] = [
  { id: "harian", label: "Harian" },
  { id: "mingguan", label: "Mingguan" },
  { id: "bulanan", label: "Bulanan" },
  { id: "tahunan", label: "Tahunan" },
];

const CATEGORY_PALETTE = [
  "#E5638A",
  "#2F1922",
  "#C9486F",
  "#F5C7D4",
  "#9E3557",
  "#73535F",
];

interface ChartPoint {
  label: string;
  omzet: number;
  profit: number;
}

export default function AdminLaporanPage() {
  const { sales, expenses, addExpense, deleteExpense, resetReports } =
    useStore();
  const [period, setPeriod] = useState<ReportPeriod>("bulanan");
  const [search, setSearch] = useState("");
  const [showExpForm, setShowExpForm] = useState(false);
  const [expTitle, setExpTitle] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const {
    filteredSales,
    filteredExpenses,
    omzet,
    modal,
    expTotal,
    netProfit,
    chartData,
    categoryBreakdown,
    maxBarVal,
  } = useMemo(() => {
    const now = new Date();
    const maxDays =
      period === "harian"
        ? 1
        : period === "mingguan"
          ? 7
          : period === "bulanan"
            ? 30
            : 365;
    const q = search.trim().toLowerCase();

    const periodSales = sales.filter((s) => {
      const age = (now.getTime() - new Date(s.soldAt).getTime()) / 86_400_000;
      return age <= maxDays;
    });

    const fs = periodSales.filter((s) => {
      if (!q) return true;
      return (
        s.code.toLowerCase().includes(q) ||
        s.etalaseNumber.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q)
      );
    });

    const fe = expenses.filter((e) => {
      const age = (now.getTime() - new Date(e.date).getTime()) / 86_400_000;
      return age <= maxDays;
    });

    const o = fs.reduce((sum, s) => sum + s.soldPrice, 0);
    const m = fs.reduce((sum, s) => sum + s.costPrice, 0);
    const ex = fe.reduce((sum, e) => sum + e.amount, 0);

    // Build chart buckets based on selected period
    const buckets: ChartPoint[] = [];
    if (period === "tahunan") {
      const monthNames = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "Mei",
        "Jun",
        "Jul",
        "Agu",
        "Sep",
        "Okt",
        "Nov",
        "Des",
      ];
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const y = d.getFullYear();
        const mo = d.getMonth();
        const items = periodSales.filter((s) => {
          const sd = new Date(s.soldAt);
          return sd.getFullYear() === y && sd.getMonth() === mo;
        });
        buckets.push({
          label: monthNames[mo],
          omzet: items.reduce((a, b) => a + b.soldPrice, 0),
          profit: items.reduce((a, b) => a + b.profit, 0),
        });
      }
    } else if (period === "bulanan") {
      // 6 buckets of 5 days each
      for (let i = 5; i >= 0; i--) {
        const endDaysAgo = i * 5;
        const startDaysAgo = endDaysAgo + 5;
        const items = periodSales.filter((s) => {
          const age = (now.getTime() - new Date(s.soldAt).getTime()) / 86_400_000;
          return age >= endDaysAgo && age < startDaysAgo;
        });
        const labelDate = new Date(now.getTime() - endDaysAgo * 86_400_000);
        buckets.push({
          label: `${labelDate.getDate()}/${labelDate.getMonth() + 1}`,
          omzet: items.reduce((a, b) => a + b.soldPrice, 0),
          profit: items.reduce((a, b) => a + b.profit, 0),
        });
      }
    } else if (period === "mingguan") {
      const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
      for (let i = 6; i >= 0; i--) {
        const target = new Date(now.getTime() - i * 86_400_000);
        const iso = target.toISOString().slice(0, 10);
        const items = periodSales.filter((s) => s.soldAt.slice(0, 10) === iso);
        buckets.push({
          label: dayNames[target.getDay()],
          omzet: items.reduce((a, b) => a + b.soldPrice, 0),
          profit: items.reduce((a, b) => a + b.profit, 0),
        });
      }
    } else {
      // Harian: 6 time slots of 4 hours
      const slots = ["00", "04", "08", "12", "16", "20"];
      for (let i = 0; i < slots.length; i++) {
        const startH = i * 4;
        const endH = startH + 4;
        const items = periodSales.filter((s) => {
          const h = new Date(s.soldAt).getHours();
          return h >= startH && h < endH;
        });
        buckets.push({
          label: `${slots[i]}:00`,
          omzet: items.reduce((a, b) => a + b.soldPrice, 0),
          profit: items.reduce((a, b) => a + b.profit, 0),
        });
      }
    }

    const maxV = Math.max(
      1,
      ...buckets.map((b) => Math.max(b.omzet, b.profit))
    );

    // Category breakdown for donut chart (supports custom categories)
    const dynamicCats: string[] = [];
    const seenCats = new Set<string>();
    for (const c of [...CATEGORIES, ...periodSales.map((s) => s.category)]) {
      const t = c.trim();
      if (t && !seenCats.has(t.toLowerCase())) {
        seenCats.add(t.toLowerCase());
        dynamicCats.push(t);
      }
    }
    const catTotals = dynamicCats.map((cat, idx) => {
      const catItems = periodSales.filter(
        (s) => s.category.toLowerCase() === cat.toLowerCase()
      );
      const total = catItems.reduce((sum, s) => sum + s.soldPrice, 0);
      return {
        category: cat,
        count: catItems.length,
        total,
        color: CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length],
      };
    });
    const totalCatOmzet = catTotals.reduce((s, c) => s + c.total, 0);
    const catWithPct = catTotals.map((c) => ({
      ...c,
      pct: totalCatOmzet > 0 ? Math.round((c.total / totalCatOmzet) * 100) : 0,
    }));

    return {
      filteredSales: fs,
      filteredExpenses: fe,
      omzet: o,
      modal: m,
      expTotal: ex,
      netProfit: o - m - ex,
      chartData: buckets,
      categoryBreakdown: catWithPct,
      maxBarVal: maxV,
    };
  }, [sales, expenses, period, search]);

  const totalCategorySales = categoryBreakdown.reduce((s, c) => s + c.total, 0);
  const donutRadius = 56;
  const donutCirc = 2 * Math.PI * donutRadius;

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

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetReports();
      setResetOpen(false);
    } finally {
      setResetting(false);
    }
  };

  return (
    <AdminShell>
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold text-[#2F1922] sm:text-[30px]">
            Laporan{" "}
            <span className="font-editorial font-bold italic text-[#E5638A]">
              Penjualan
            </span>
          </h1>
          <p className="mt-0.5 text-[13px] text-[#73535F]">
            Ringkasan omzet, modal, untung bersih, dan grafik performa toko.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#F0CDD7] bg-white px-4 text-[12px] font-bold text-[#C9486F] transition-colors hover:bg-[#FADDE5]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Laporan</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#E5638A] px-5 text-[12px] font-bold text-white transition-colors hover:bg-[#C9486F]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      {/* Period Tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {PERIOD_LABELS.map((tab) => {
          const active = period === tab.id;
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

      {/* KPI Cards */}
      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[22px] bg-[#E5638A] p-5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#FADDE5]">
              UNTUNG BERSIH
            </p>
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-[#C9486F] text-white">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[24px] font-extrabold text-white">
            {formatRupiah(netProfit)}
          </p>
          <p className="mt-1 text-[11px] font-bold text-[#FADDE5]">
            {filteredSales.length} pcs terjual
          </p>
        </div>

        <div className="rounded-[22px] border border-[#F0CDD7] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#73535F]">
              OMZET
            </p>
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-[#FADDE5] text-[#C9486F]">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[22px] font-extrabold text-[#2F1922]">
            {formatCompactRupiah(omzet)}
          </p>
          <p className="mt-1 text-[11px] text-[#73535F]">
            Rata-rata{" "}
            {filteredSales.length > 0
              ? formatCompactRupiah(omzet / filteredSales.length)
              : "Rp 0"}{" "}
            / pcs
          </p>
        </div>

        <div className="rounded-[22px] border border-[#F0CDD7] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#73535F]">
              MODAL BARANG
            </p>
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-[#F8ECE4] text-[#2F1922]">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[22px] font-extrabold text-[#2F1922]">
            {formatCompactRupiah(modal)}
          </p>
          <p className="mt-1 text-[11px] text-[#73535F]">
            Total modal terjual
          </p>
        </div>

        <div className="rounded-[22px] border border-[#F0CDD7] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#73535F]">
              PENGELUARAN
            </p>
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-[#FADDE5] text-[#C9486F]">
              <Receipt className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[22px] font-extrabold text-[#C9486F]">
            {formatCompactRupiah(expTotal)}
          </p>
          <p className="mt-1 text-[11px] text-[#73535F]">
            {filteredExpenses.length} catatan biaya
          </p>
        </div>
      </div>

      {/* Charts Row (Solid Flat Pink & Cream, Pure SVG) */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Bar + Trend Chart */}
        <section className="rounded-[24px] border border-[#F0CDD7] bg-white p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-extrabold text-[#2F1922]">
                Grafik Penjualan &amp;{" "}
                <span className="font-editorial font-bold italic text-[#E5638A]">
                  Untung
                </span>
              </h2>
              <p className="text-[11px] text-[#73535F]">
                Perbandingan omzet dan untung bersih per periode.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#2F1922]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E5638A]" />
                Omzet
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#2F1922]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2F1922]" />
                Untung
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-[220px] items-end justify-between gap-2 sm:gap-4">
            {chartData.map((point, idx) => {
              const omzetH = Math.max(
                point.omzet > 0 ? 12 : 4,
                Math.round((point.omzet / maxBarVal) * 164)
              );
              const profitH = Math.max(
                point.profit > 0 ? 10 : 4,
                Math.round((Math.max(0, point.profit) / maxBarVal) * 164)
              );
              const active = hoveredBar === idx;
              return (
                <div
                  key={`${point.label}-${idx}`}
                  onMouseEnter={() => setHoveredBar(idx)}
                  onMouseLeave={() => setHoveredBar(null)}
                  className="relative flex flex-1 flex-col items-center gap-2"
                >
                  {active && (point.omzet > 0 || point.profit > 0) && (
                    <div className="absolute -top-10 z-10 whitespace-nowrap rounded-[10px] bg-[#2F1922] px-2.5 py-1 text-[10px] font-bold text-white">
                      {formatCompactRupiah(point.omzet)} / +
                      {formatCompactRupiah(point.profit)}
                    </div>
                  )}
                  <div className="flex h-[172px] w-full items-end justify-center gap-1 sm:gap-1.5">
                    <motion.div
                      initial={{ height: 4 }}
                      animate={{ height: omzetH }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      className={`w-3 max-w-[20px] flex-1 rounded-t-[8px] sm:w-4 ${
                        active ? "bg-[#C9486F]" : "bg-[#E5638A]"
                      }`}
                    />
                    <motion.div
                      initial={{ height: 4 }}
                      animate={{ height: profitH }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      className="w-3 max-w-[20px] flex-1 rounded-t-[8px] bg-[#2F1922] sm:w-4"
                    />
                  </div>
                  <span className="text-[11px] font-bold text-[#73535F]">
                    {point.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Donut Chart: Penjualan per Kategori */}
        <section className="rounded-[24px] border border-[#F0CDD7] bg-white p-5 sm:p-6 lg:col-span-5">
          <h2 className="text-[16px] font-extrabold text-[#2F1922]">
            Penjualan per{" "}
            <span className="font-editorial font-bold italic text-[#E5638A]">
              Kategori
            </span>
          </h2>
          <p className="text-[11px] text-[#73535F]">
            Proporsi omzet berdasarkan jenis produk.
          </p>

          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
            <div className="relative h-[148px] w-[148px] shrink-0">
              <svg
                viewBox="0 0 148 148"
                className="h-full w-full -rotate-90"
              >
                <circle
                  cx="74"
                  cy="74"
                  r={donutRadius}
                  fill="none"
                  stroke="#F8ECE4"
                  strokeWidth="18"
                />
                {totalCategorySales > 0 &&
                  categoryBreakdown.reduce<{
                    offset: number;
                    nodes: React.ReactNode[];
                  }>(
                    (acc, item) => {
                      const len = (item.total / totalCategorySales) * donutCirc;
                      if (len > 0) {
                        acc.nodes.push(
                          <circle
                            key={item.category}
                            cx="74"
                            cy="74"
                            r={donutRadius}
                            fill="none"
                            stroke={item.color}
                            strokeWidth="18"
                            strokeDasharray={`${len} ${donutCirc - len}`}
                            strokeDashoffset={-acc.offset}
                          />
                        );
                      }
                      return { offset: acc.offset + len, nodes: acc.nodes };
                    },
                    { offset: 0, nodes: [] }
                  ).nodes}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-bold text-[#73535F]">
                  TOTAL
                </span>
                <span className="text-[15px] font-extrabold text-[#2F1922]">
                  {formatCompactRupiah(totalCategorySales)}
                </span>
              </div>
            </div>

            <div className="w-full space-y-2.5">
              {categoryBreakdown.map((item) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between gap-2 text-[12px]"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-bold text-[#2F1922]">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#73535F]">
                      {formatCompactRupiah(item.total)}
                    </span>
                    <span className="rounded-full bg-[#FADDE5] px-2 py-0.5 text-[10px] font-extrabold text-[#C9486F]">
                      {item.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 2-Column Content: Expenses & Sales History */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Pengeluaran Umum */}
        <section className="rounded-[24px] border border-[#F0CDD7] bg-white p-5 lg:col-span-5">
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
            {filteredExpenses.length === 0 && (
              <div className="rounded-[14px] border border-[#F0CDD7] bg-[#FFF7F2] p-6 text-center text-[12px] text-[#73535F]">
                Belum ada pengeluaran tercatat.
              </div>
            )}
          </div>
        </section>

        {/* Riwayat Penjualan */}
        <section className="rounded-[24px] border border-[#F0CDD7] bg-white p-5 lg:col-span-7">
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

      {/* Confirmation Modal: Reset Laporan Keuangan */}
      <AnimatePresence>
        {resetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={() => !resetting && setResetOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#2F1922]/75 p-4 sm:items-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] rounded-[24px] border-2 border-[#E5638A] bg-white p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[#FADDE5] text-[#C9486F]">
                    <AlertTriangle className="h-5 w-5" />
                  </span>
                  <h2 className="text-[18px] font-extrabold text-[#2F1922]">
                    Reset Laporan?
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setResetOpen(false)}
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-[#F8ECE4] text-[#2F1922]"
                  aria-label="Tutup"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-[13px] leading-[1.6] text-[#73535F]">
                Semua data <strong className="text-[#2F1922]">Riwayat Penjualan</strong>{" "}
                dan <strong className="text-[#2F1922]">Pengeluaran Umum</strong>{" "}
                akan dihapus permanen. Produk aktif, testimoni, akun admin, dan
                pengaturan toko tetap aman.
              </p>

              <div className="mt-6 flex gap-2.5">
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => setResetOpen(false)}
                  className="h-[44px] flex-1 cursor-pointer rounded-full bg-[#F8ECE4] text-[13px] font-bold text-[#2F1922] disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={handleConfirmReset}
                  className="h-[44px] flex-1 cursor-pointer rounded-full bg-[#C9486F] text-[13px] font-bold text-white hover:bg-[#E5638A] disabled:opacity-50"
                >
                  {resetting ? "Mereset..." : "Ya, Reset"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
