"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ExternalLink,
  Home,
  LogOut,
  Package,
  Settings,
} from "lucide-react";
import { useEffect } from "react";
import { useStore } from "@/context/StoreContext";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Beranda", icon: Home },
  { href: "/admin/produk", label: "Produk", icon: Package },
  { href: "/admin/laporan", label: "Laporan", icon: BarChart3 },
  { href: "/admin/pengaturan", label: "Pengaturan", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdminLoggedIn, authChecked, logoutAdmin } = useStore();

  useEffect(() => {
    if (authChecked && !isAdminLoggedIn) {
      router.replace("/admin");
    }
  }, [authChecked, isAdminLoggedIn, router]);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF7F2] text-[14px] font-bold text-[#C9486F]">
        Memuat panel admin...
      </div>
    );
  }

  if (!isAdminLoggedIn) {
    return null;
  }

  const handleLogout = async () => {
    await logoutAdmin();
    router.replace("/admin");
  };

  return (
    <div className="min-h-screen bg-[#FFF7F2] text-[#2F1922] lg:flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[256px] lg:shrink-0 lg:flex-col lg:border-r lg:border-[#F0CDD7] lg:bg-[#FADDE5] lg:p-6">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Logo Fitri Olshop"
            className="h-10 w-10 shrink-0 rounded-[12px] bg-white object-contain p-1"
          />
          <div>
            <p className="font-editorial text-[20px] font-bold italic leading-none text-[#C9486F]">
              fitri olshop.
            </p>
            <p className="mt-1 text-[11px] font-bold tracking-[0.06em] text-[#73535F]">
              PANEL ADMIN
            </p>
          </div>
        </Link>

        <nav className="mt-8 flex-1 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-[14px] px-4 py-3 text-[14px] font-bold transition-colors ${
                  active
                    ? "bg-[#E5638A] text-white"
                    : "text-[#2F1922] hover:bg-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[#F0CDD7] pt-5">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-[12px] bg-white px-4 py-2.5 text-[13px] font-bold text-[#2F1922] hover:text-[#C9486F]"
          >
            <span>Lihat Toko</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] px-4 py-2.5 text-[13px] font-bold text-[#C9486F] hover:bg-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 pb-28 lg:pb-12">
        {/* Mobile Top Bar */}
        <div className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-[#F0CDD7] bg-[#FFF7F2] px-4 sm:px-6 lg:hidden">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Logo Fitri Olshop"
              className="h-8 w-8 shrink-0 rounded-[9px] object-contain"
            />
            <span className="font-editorial text-[19px] font-bold italic text-[#C9486F]">
              fitri olshop.
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full bg-[#FADDE5] px-3 py-1.5 text-[11px] font-bold text-[#C9486F]"
          >
            <span>Lihat Toko</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>

        <div className="mx-auto w-full max-w-[1160px] px-4 pt-6 sm:px-6 lg:px-10 lg:pt-8">
          {children}
        </div>
      </div>

      {/* Mobile Bottom Navigation PWA */}
      <nav className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-[448px] -translate-x-1/2 rounded-[22px] bg-[#2F1922] px-2 py-2 lg:hidden">
        <ul className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-1 rounded-[16px] py-2 text-[11px] font-bold transition-colors ${
                    active
                      ? "bg-[#E5638A] text-white"
                      : "text-[#FADDE5] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
