# Perencanaan Proyek — Fitri Olshop

Dokumen ini merangkum seluruh hasil diskusi dan keputusan arsitektur, fitur, alur kerja, teknologi, database, hosting, serta arah desain untuk **Fitri Olshop** sebelum masuk ke tahap pembuatan kode dan desain di Figcraft.

---

## 1. Gambaran Umum & Produk yang Dijual

- **Nama Toko:** Fitri Olshop
- **Jenis Usaha:** Pakaian thrift (berbagai jenis: **Kemeja, Kaos, Rajut, Cardigan, Celana Jeans**, dan lain-lain).
- **Aturan Informasi Produk:**
  - **Tidak membahas** persentase kondisi maupun daftar minus.
  - **Tidak ada** promo/diskon atau paket bundle.
  - **Tidak ada** keranjang/checkout atau login pelanggan di dalam website penjualan.
  - Harga ditentukan oleh admin dan **bisa dinegosiasikan langsung melalui WhatsApp**.
  - Setiap barang unik (terjual = langsung habis). Saat admin menandai barang terjual, barang hilang dari katalog publik.
- **Data Produk:**
  - **Wajib:** Foto Barang (minimal **1**, maksimal **4** foto), Harga Jual, Jenis Produk, Kode Produk Otomatis, Nomor Etalase.
  - **Opsional:** Size, Berat Badan (BB), Tinggi Badan (TB), Nama Brand, Deskripsi.
  - **Privat (Hanya di Panel Admin):** Harga Modal (untuk perhitungan untung bersih).

---

## 2. Arsitektur Aplikasi (Opsi A)

- **Model:** **1 Project Next.js & 1 Repositori GitHub** (Monolith / Multi-Route).
- **Koneksi Dua Website:**
  - `/` — **Website Penjualan (Storefront)** tanpa fitur login.
  - `/admin` — **Website Manajemen Penjualan (Panel Admin)** dengan fitur login terenkripsi dan **installable PWA** (Android & iOS).
- **Repositori GitHub:** `https://github.com/dantenihhh-ops/fitriOlshopp.git`
- **Folder Kerja:** `E:\Fitri Olshop` *(file inisialisasi lama akan dibersihkan saat mulai setup awal)*.

---

## 3. Sistem Kode Produk & Nomor Etalase

Sistem menggunakan **dua identitas** yang saling terhubung agar memudahkan admin mengelola label fisik maupun pelanggan mencari barang tanpa menghafal kode:

1. **Kode Produk Otomatis (`FT[Inisial]-[Nomor]`)**
   - Inisial toko: **`FT`**.
   - Inisial produk mengikuti huruf awal kategori:
     - Jeans → `FTJ-001`, `FTJ-002`, dst.
     - Rajut → `FTR-001`, `FTR-002`, dst.
     - Kemeja & Kaos (digabung) → `FTK-001`, `FTK-002`, dst.
     - Cardigan / kategori lain → mengikuti inisial huruf awal (mis. `FTC-001`).
   - **Aturan pakai ulang (recycle):** Jika suatu produk terjual atau dihapus (mis. `FTJ-001`), maka saat admin menambah barang baru di kategori yang sama, sistem otomatis memakai kembali **nomor terkecil yang kosong** (`FTJ-001`) selama tidak ada kode yang sama aktif.
2. **Nomor Etalase (Konversi Nomor ↔ Kode)**
   - Nomor pendek yang mudah diingat (mis. `01`, `02`, `03`, dst.).
   - Contoh pemetaan: `01` → `FTJ-001`, `02` → `FTK-004`.
   - Di kolom pencarian (baik di **website penjualan** maupun **panel admin**), saat mengetik `01` / `1`, langsung muncul produk dengan Nomor Etalase `01`. Pencarian juga tetap mendukung kode (`FTJ-001`), nama brand, dan jenis produk.

---

## 4. Fitur Lengkap

### A. Website Penjualan (`/` — Tanpa Login)
1. **About** — Profil singkat Fitri Olshop.
2. **Katalog Produk:**
   - Filter kategori (Kemeja & Kaos, Rajut, Cardigan, Jeans, dll.).
   - Sorting ascending / descending (mis. harga & terbaru).
   - Pencarian cepat berdasarkan **Nomor Etalase**, **Kode Produk**, brand, atau jenis.
3. **Detail Produk:**
   - Galeri **1–4 foto** dengan fitur **zoom**.
   - Menampilkan Nomor Etalase, Kode Produk, Harga, Jenis Produk, serta field opsional (Size, BB, TB, Brand, Deskripsi).
   - Tombol **Salin Link Produk** untuk memudahkan berbagi ke status WA / teman.
4. **Pesan via WhatsApp Admin:**
   - Klik tombol **Pesan** langsung membuka chat WhatsApp admin dengan teks otomatis berisi rincian produk (Nomor Etalase, Kode Produk, Jenis, Size jika ada, Harga, dan Link Produk).
5. **Alamat & Proses Pemesanan / Pengantaran:**
   - Alamat lokasi untuk melihat barang secara langsung + tombol **Buka di Google Maps**.
   - Info pemesanan: **COD hanya area sekitar Daerah Wono**.
   - Info pengantaran: **J&T, POS, diantarkan, atau ambil di tempat**.
6. **Informasi Jasa Titip Preloved:**
   - Bagian khusus berisi informasi singkat jasa titip preloved + **tombol hubungi admin** (mengarah ke WhatsApp).
7. **Rating & Testimoni:**
   - Dikontrol penuh oleh admin (dapat diaktifkan/disembunyikan).
   - Menampilkan rating dan **foto screenshot chat testimoni**.

### B. Website Manajemen Penjualan (`/admin` — Login + PWA)
1. **Login Admin:**
   - Akun dibuat melalui seed/sistem langsung di database.
   - Password disimpan ter-hash aman menggunakan `bcryptjs` (bukan teks biasa).
   - Sesi dilindungi HTTP-only cookie.
2. **Installable PWA (Android & iOS):**
   - Dilengkapi `manifest.json`, `service worker`, `apple-touch-icon`, dan meta tag iOS agar dapat di-install dari Chrome (Android) maupun Safari (*Share → Add to Home Screen* di iOS).
3. **CRUD Produk & List Terstruktur per Area Kategori:**
   - Tampilan daftar barang dikelompokkan rapi per area (Jeans, Rajut, Kemeja & Kaos, Cardigan, dll.).
   - Form tambah/edit: Jenis Produk, Kode Otomatis, Nomor Etalase, **1–4 foto** (optimasi otomatis WebP kualitas tinggi ~82–85%), Harga Jual, **Harga Modal (privat)**, serta kolom opsional (Size, BB/TB, Brand, Deskripsi).
4. **Tandai Terjual vs Hapus Biasa:**
   - **Tandai Terjual (Sold Out):** Muncul popup **konfirmasi harga jual akhir (hasil nego WA)** → produk otomatis hilang dari katalog publik, kode dibebaskan untuk dipakai ulang, dan transaksi disimpan ke **Riwayat Penjualan** untuk laporan.
   - **Hapus Permanen:** Menghapus barang salah input/batal dijual tanpa masuk laporan pendapatan.
5. **Laporan Keuangan (Modal, Omzet & Untung):**
   - Rekap pendapatan **harian, mingguan, bulanan, dan tahunan**.
   - Menampilkan total modal, omzet, dan untung bersih.
   - **Pencatatan Pengeluaran Umum** (mis. beli bal thrift, plastik packing, ongkir kulakan) untuk perhitungan laba bersih lebih akurat.
   - Fitur **Filter & Pencarian Riwayat Penjualan + Export CSV**.
6. **Manajemen Rating & Foto Testimoni:**
   - Upload foto screenshot chat testimoni, atur rating, dan toggle tampil/sembunyi di website penjualan.
7. **Pengaturan Toko Terpusat:**
   - Kelola Nomor WhatsApp admin, alamat toko, link Google Maps, teks About, dan informasi Jasa Titip Preloved langsung dari panel admin.

---

## 5. Alur Kerja (User Flow)

1. **Admin Input Produk:** Login PWA → Tambah Produk → pilih Jenis Produk → Kode (`FTJ-001`) & Nomor Etalase (`01`) disarankan otomatis → upload 1–4 foto (kompresi WebP berkualitas) → isi Harga Jual, Harga Modal, & info opsional → Simpan → langsung tampil di website penjualan.
2. **Pembeli Belanja:** Buka `/` → filter/sort/cari (nomor etalase/kode/brand) → lihat detail & zoom foto → klik **Pesan via WhatsApp** → pesan otomatis terisi → nego & atur COD Wono / J&T / POS / antar / ambil di tempat lewat WA.
3. **Admin Tutup Penjualan:** Cari barang (via nomor/kode/area) → klik **Tandai Terjual** → konfirmasi **harga deal akhir** → produk hilang dari katalog publik, kode siap dipakai ulang, laporan harian/mingguan/bulanan/tahunan langsung diperbarui.
4. **Hapus Salah Input:** Klik **Hapus Permanen** → hilang dari katalog & kode dibebaskan tanpa masuk laporan.

---

## 6. Teknologi, Database & Hosting

Dipilih **Opsi A (Vercel + Cloud DB + Cloud Storage)** karena usaha bersifat pribadi (berbeda dengan proyek PBL Cafe 3 Rasa yang memakai cPanel bersama satu kelas di `tkj3a.my.id`).

| Komponen | Pilihan | Keterangan |
|---|---|---|
| **Bahasa** | TypeScript | Aman tipe data end-to-end (frontend, API, DB). |
| **Framework** | Next.js (App Router) + React | Satu project untuk `/`, `/admin`, dan `/api/*`. |
| **Styling & Animasi** | Tailwind CSS + Framer Motion | Responsif mobile-first & transisi halus. |
| **ORM** | Prisma | Manajemen skema & query database yang rapi. |
| **Database** | PostgreSQL Cloud (**Neon** atau **Supabase**) | Privat, stabil, tersedia paket gratis, cocok untuk Vercel. |
| **Penyimpanan Foto** | **Cloudinary** atau **Supabase Storage** | Foto tidak hilang saat redeploy; mendukung optimasi WebP kualitas tinggi. |
| **Optimasi Gambar** | `sharp` / transformasi WebP (~82–85%) | Ukuran ringan, ketajaman warna & detail pakaian tetap terjaga. |
| **Keamanan & Validasi** | `bcryptjs` + HTTP-only Cookie + `zod` | Password ter-hash, sesi aman, validasi input ketat. |
| **Hosting** | **Vercel** | Auto-deploy dari GitHub `fitriOlshopp`, HTTPS otomatis (syarat PWA). |

---

## 7. Arah Desain UI/UX (Untuk Dibuat di Figcraft)

- **Tools Desain:** Figcraft (`C:\laragon\www\figcraft`)
- **Konsep Warna:** **Dominan Pink** dengan **warna sekunder Cream** (terinspirasi dari referensi yang diberikan pengguna — nuansa hangat, manis, feminin, dan bersih untuk katalog fashion thrift).
- **Palet Warna Solid (Flat — tanpa gradient & tanpa efek kaca/transparan):**

| Peran | Nama | Hex Solid |
|---|---|---|
| **Dominant / Primary Accent** | Rose Pink | `#E5638A` |
| **Primary Hover / Active** | Deep Rose | `#C9486F` |
| **Pink Surface (Highlight / Section)** | Blush Pink | `#FADDE5` |
| **Pink Border / Chip** | Dusty Rose Border | `#E8B8C7` |
| **Secondary Background (Canvas)** | Warm Cream | `#FFF7F2` |
| **Secondary Surface (Section/Input)** | Soft Cream | `#F8ECE4` |
| **Card Background** | Pure White | `#FFFFFF` |
| **Text Utama (Kontras Tinggi)** | Deep Plum | `#331B24` |
| **Text Sekunder** | Cocoa Rose | `#6B4A55` |

- **Prinsip Layout:**
  - **Mobile-first** (nyaman dibuka dari link status WA/IG dan PWA HP).
  - **Asimetris & editorial** (hindari tampilan template seragam yang semua rata tengah).
  - Tipografi berkarakter dengan tracking negatif pada heading (`-0.02em` s/d `-0.04em`).
  - Kartu produk menonjolkan **badge Nomor Etalase** yang jelas, foto rasio konsisten, harga, dan tombol aksi yang tegas.

---

## 8. Tahapan Eksekusi Berikutnya

1. **Desain di Figcraft (`C:\laragon\www\figcraft`)** — merancang tampilan halaman utama, katalog, detail produk, info jastip/alamat, testimoni, serta login & dashboard admin PWA dengan palet **Pink + Cream**.
2. **Bersihkan folder lama & Setup Git** — bersihkan isi lama `E:\Fitri Olshop`, `git init`, hubungkan remote `https://github.com/dantenihhh-ops/fitriOlshopp.git`.
3. **Inisialisasi Project Next.js + Prisma + PostgreSQL Cloud + Storage Foto**.
4. **Pembuatan Backend API & Autentikasi Admin** (termasuk logika kode otomatis + recycle & mapping Nomor Etalase).
5. **Pembuatan Website Penjualan (`/`)** sesuai desain Figcraft.
6. **Pembuatan Panel Admin (`/admin`) + Konfigurasi PWA (Android & iOS)**.
7. **Pengujian Lengkap & Deploy ke Vercel**.
