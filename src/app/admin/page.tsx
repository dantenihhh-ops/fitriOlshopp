"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useStore } from "@/context/StoreContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { isAdminLoggedIn, loginAdmin } = useStore();
  const [username, setUsername] = useState("admin@fitriolshop.id");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAdminLoggedIn) {
      router.replace("/admin/dashboard");
    }
  }, [isAdminLoggedIn, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const ok = loginAdmin(username, password);
    if (ok) {
      router.push("/admin/dashboard");
    } else {
      setError("Masukkan email/username dan password minimal 4 karakter.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8ECE4] p-5">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="w-full max-w-[380px] overflow-hidden rounded-[30px] border-2 border-[#F0CDD7] bg-[#FFF7F2]"
      >
        <div className="bg-[#E5638A] px-6 py-10 text-center">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[24px] bg-[#FFF7F2] p-2">
            <img
              src="/logo.png"
              alt="Logo Fitri Olshop"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="mt-4 text-[20px] font-bold text-white">
            Fitri Olshop Admin
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="p-7">
          <h2 className="text-[24px] font-bold text-[#2F1922]">Masuk</h2>

          <div className="mt-5">
            <label className="block text-[13px] font-bold text-[#2F1922]">
              Email / Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 h-[48px] w-full rounded-[14px] border-2 border-[#F0CDD7] bg-white px-4 text-[14px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <label className="block text-[13px] font-bold text-[#2F1922]">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-[48px] w-full rounded-[14px] border-2 border-[#F0CDD7] bg-white px-4 text-[14px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>

          {error && (
            <p className="mt-3 text-[12px] font-bold text-[#C9486F]">{error}</p>
          )}

          <button
            type="submit"
            className="mt-6 h-[50px] w-full cursor-pointer rounded-full bg-[#E5638A] text-[15px] font-bold text-white transition-colors hover:bg-[#C9486F]"
          >
            Masuk
          </button>

          <Link
            href="/"
            className="mt-4 block text-center text-[13px] font-bold text-[#73535F] hover:text-[#C9486F]"
          >
            ← Kembali ke Website Penjualan
          </Link>
        </form>
      </motion.div>
    </div>
  );
}
