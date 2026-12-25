"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Home, Package, Settings } from "lucide-react";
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
  const { isAdminLoggedIn } = useStore();

  useEffect(() => {
    if (!isAdminLoggedIn) {
      router.replace("/admin");
    }
  }, [isAdminLoggedIn, router]);

  if (!isAdminLoggedIn) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F8ECE4] pb-24">
      <div className="mx-auto min-h-screen max-w-[480px] bg-[#FFF7F2] px-5 pb-10 pt-6 md:border-x md:border-[#F0CDD7]">
        {children}
      </div>

      {/* Bottom Navigation PWA */}
      <nav className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-[448px] -translate-x-1/2 rounded-[22px] bg-[#2F1922] px-2 py-2">
        <ul className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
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
