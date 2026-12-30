"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, Plus, X } from "lucide-react";
import { Suspense, useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES, ProductCategory } from "@/lib/types";
import { compressImageToWebP } from "@/lib/compress-image";
import {
  generateNextProductCode,
  suggestNextEtalaseNumber,
} from "@/lib/utils";

function ProductFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const { products, addProduct, updateProduct } = useStore();

  const editingProduct = editId
    ? products.find((p) => p.id === editId)
    : undefined;

  const [category, setCategory] = useState<ProductCategory>("Rajut");
  const [name, setName] = useState("");
  const [etalaseNumber, setEtalaseNumber] = useState("01");
  const [price, setPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [size, setSize] = useState("");
  const [weightRange, setWeightRange] = useState("");
  const [heightRange, setHeightRange] = useState("");
  const [brand, setBrand] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingProduct) {
      setCategory(editingProduct.category);
      setName(editingProduct.name);
      setEtalaseNumber(editingProduct.etalaseNumber);
      setPrice(String(editingProduct.price));
      setCostPrice(String(editingProduct.costPrice));
      setSize(editingProduct.size ?? "");
      setWeightRange(editingProduct.weightRange ?? "");
      setHeightRange(editingProduct.heightRange ?? "");
      setBrand(editingProduct.brand ?? "");
      setDescription(editingProduct.description ?? "");
      setPhotos(editingProduct.photos);
    } else {
      setEtalaseNumber(suggestNextEtalaseNumber(products));
    }
  }, [editingProduct, products.length]);

  const lockedCode = useMemo(() => {
    if (editingProduct) return editingProduct.code;
    return generateNextProductCode(category || "Produk", products);
  }, [editingProduct, category, products]);

  const categorySuggestions = useMemo(() => {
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

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const remaining = 4 - photos.length;
    const selected = files.slice(0, remaining);
    e.target.value = "";

    const compressed = await Promise.all(
      selected.map((file) => compressImageToWebP(file).catch(() => null))
    );
    const valid = compressed.filter((s): s is string => typeof s === "string");
    if (valid.length > 0) {
      setPhotos((prev) => [...prev, ...valid].slice(0, 4));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const numPrice = Number(price);
    const numCost = Number(costPrice);

    if (!category.trim()) {
      setError("Jenis produk wajib diisi.");
      return;
    }
    if (!numPrice || numPrice <= 0) {
      setError("Harga jual wajib diisi.");
      return;
    }

    const finalPhotos =
      photos.length > 0
        ? photos
        : [
            `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#FADDE5"/><text x="300" y="308" text-anchor="middle" fill="#C9486F" font-family="Arial" font-size="24" font-weight="700">${name || category}</text></svg>`
            )}`,
          ];

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        etalaseNumber,
        name: name.trim() || `${category} Pilihan`,
        price: numPrice,
        costPrice: numCost || 0,
        size,
        weightRange,
        heightRange,
        brand,
        description,
        photos: finalPhotos,
      });
    } else {
      addProduct({
        etalaseNumber,
        category,
        name: name.trim() || `${category} Pilihan`,
        price: numPrice,
        costPrice: numCost || 0,
        size,
        weightRange,
        heightRange,
        brand,
        description,
        photos: finalPhotos,
      });
    }
    router.push("/admin/produk");
  };

  return (
    <AdminShell>
      <header className="flex items-center gap-3">
        <Link
          href="/admin/produk"
          className="grid h-10 w-10 place-items-center rounded-full border border-[#F0CDD7] bg-white text-[#2F1922] hover:border-[#E5638A]"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-[24px] font-extrabold text-[#2F1922] sm:text-[28px]">
          {editingProduct ? "Edit" : "Tambah"}{" "}
          <span className="font-editorial font-bold italic text-[#E5638A]">
            Produk
          </span>
        </h1>
      </header>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left: Photos */}
        <div className="rounded-[22px] border border-[#F0CDD7] bg-white p-5 lg:col-span-5">
          <label className="block text-[13px] font-bold text-[#2F1922]">
            Foto Produk (1–4 foto)
          </label>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {photos.map((src, idx) => (
              <div
                key={idx}
                className="relative aspect-square overflow-hidden rounded-[14px] border border-[#E5638A] bg-[#FFF7F2]"
              >
                <img
                  src={src}
                  alt={`Foto ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPhotos((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="absolute right-2 top-2 grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-[#2F1922] text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {photos.length < 4 && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-[14px] border-2 border-dashed border-[#E5638A] bg-[#FFF7F2] text-[#C9486F] transition-colors hover:bg-[#FADDE5]">
                <Plus className="h-6 w-6" />
                <span className="mt-1.5 text-[12px] font-bold">Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* Right: Form Fields */}
        <div className="space-y-4 rounded-[22px] border border-[#F0CDD7] bg-white p-5 lg:col-span-7">
          <div>
            <label className="block text-[12px] font-bold text-[#2F1922]">
              Nama Produk
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mis. Cardigan Rajut Oversize"
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="product-category-input"
              className="block text-[12px] font-bold text-[#2F1922]"
            >
              Jenis Produk
            </label>
            <input
              id="product-category-input"
              type="text"
              list="category-suggestions"
              value={category}
              disabled={Boolean(editingProduct)}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Pilih atau ketik jenis baru (mis. Dress, Outer, Rok)"
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] font-bold text-[#2F1922] placeholder:font-normal placeholder:text-[#73535F]/70 disabled:opacity-50 focus:border-[#E5638A] focus:outline-none"
            />
            <datalist id="category-suggestions">
              {categorySuggestions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {categorySuggestions.map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={Boolean(editingProduct)}
                  onClick={() => setCategory(c)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition-colors disabled:opacity-50 ${
                    category.toLowerCase() === c.toLowerCase()
                      ? "bg-[#E5638A] text-white"
                      : "bg-[#FADDE5] text-[#2F1922] hover:bg-[#F5C7D4]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 text-[12px] font-bold text-[#2F1922]">
                <span>Kode Produk</span>
                <Lock className="h-3 w-3 text-[#C9486F]" />
              </label>
              <input
                type="text"
                value={lockedCode}
                readOnly
                aria-readonly="true"
                className="mt-1.5 h-[44px] w-full cursor-not-allowed rounded-[12px] bg-[#FADDE5] px-4 text-[13px] font-extrabold text-[#C9486F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#2F1922]">
                Nomor Etalase
              </label>
              <input
                type="text"
                value={etalaseNumber}
                onChange={(e) => setEtalaseNumber(e.target.value)}
                className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] font-bold text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-[#2F1922]">
                Harga Jual (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="65000"
                className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] font-bold text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#2F1922]">
                Harga Modal (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                placeholder="30000"
                className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] font-bold text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-[#2F1922]">
                Size (opsional)
              </label>
              <input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="M–L"
                className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#2F1922]">
                Brand (opsional)
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Uniqlo"
                className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-[#2F1922]">
                BB (opsional)
              </label>
              <input
                type="text"
                value={weightRange}
                onChange={(e) => setWeightRange(e.target.value)}
                placeholder="45–60 kg"
                className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#2F1922]">
                TB (opsional)
              </label>
              <input
                type="text"
                value={heightRange}
                onChange={(e) => setHeightRange(e.target.value)}
                placeholder="155–165 cm"
                className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#2F1922]">
              Deskripsi (opsional)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tulis keterangan singkat produk..."
              className="mt-1.5 w-full rounded-[12px] border border-[#F0CDD7] bg-[#FFF7F2] p-3.5 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-[12px] font-bold text-[#C9486F]">{error}</p>
          )}

          <button
            type="submit"
            className="h-[50px] w-full cursor-pointer rounded-full bg-[#E5638A] text-[15px] font-bold text-white transition-colors hover:bg-[#C9486F]"
          >
            Simpan Produk
          </button>
        </div>
      </form>
    </AdminShell>
  );
}

export default function AdminProdukBaruPage() {
  return (
    <Suspense fallback={null}>
      <ProductFormInner />
    </Suspense>
  );
}
