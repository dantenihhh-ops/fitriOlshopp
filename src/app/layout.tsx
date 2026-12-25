import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";

export const metadata: Metadata = {
  title: "Fitri Olshop — Pakaian Thrift Pilihan",
  description:
    "Kemeja, kaos, rajut, cardigan, dan celana jeans thrift pilihan. Area sekitaran Daerah Wono.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Fitri Olshop",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#E5638A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#FFF7F2] text-[#2F1922]">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
