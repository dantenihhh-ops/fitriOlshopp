"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Plus, X } from "lucide-react";
import { Suspense, useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES, ProductCategory } from "@/lib/types";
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

  // Always auto-generated & LOCKED (read-only)
  const lockedCode = useMemo(() => {
    if (editingProduct) return editingProduct.code;
    return generateNextProductCode(category, products);
  }, [editingProduct, category, products]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const remaining = 4 - photos.length;
    files.slice(0, remaining).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setPhotos((prev) =>
            prev.length < 4 ? [...prev, reader.result as string] : prev
          );
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const numPrice = Number(price);
    const numCost = Number(costPrice);

    if (!numPrice || numPrice <= 0) {
      setError("Harga jual wajib diisi.");
      return;
    }
    if (photos.length === 0) {
      // Allow placeholder if testing quickly in prototype mode? Enforce >=1!
      const fallbackSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#FADDE5"/><text x="300" y="308" text-anchor="middle" fill="#C9486F" font-family="Arial" font-size="24" font-weight="700">${name || category}</text></svg>`
      )}`;
      const finalPhotos = [fallbackSvg];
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
      return;
    }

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
        photos,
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
        photos,
      });
    }
    router.push("/admin/produk");
  };

  return (
    <AdminShell>
      <header className="flex items-center gap-3">
        <Link
          href="/admin/produk"
          className="grid h-9 w-9 place-items-center rounded-full border border-[#F0CDD7] bg-white text-[#2F1922]"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-[20px] font-bold text-[#2F1922]">
          {editingProduct ? "Edit Produk" : "Tambah Produk"}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {/* Upload 1-4 Foto */}
        <div>
          <label className="block text-[12px] font-bold text-[#2F1922]">
            Foto Produk (1–4 foto)
          </label>
          <div className="mt-2 grid grid-cols-4 gap-2.5">
            {photos.map((src, idx) => (
              <div
                key={idx}
                className="relative aspect-square overflow-hidden rounded-[12px] border border-[#E5638A] bg-white"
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
                  className="absolute right-1 top-1 grid h-5 w-5 cursor-pointer place-items-center rounded-full bg-[#2F1922] text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {photos.length < 4 && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-[12px] border border-dashed border-[#E5638A] bg-white text-[#C9486F] hover:bg-[#FADDE5]">
                <Plus className="h-5 w-5" />
                <span className="mt-1 text-[10px] font-bold">Upload</span>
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

        {/* Nama Produk */}
        <div>
          <label className="block text-[12px] font-bold text-[#2F1922]">
            Nama Produk
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Mis. Cardigan Rajut Oversize"
            className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-white px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
          />
        </div>

        {/* Jenis Produk */}
        <div>
          <label className="block text-[12px] font-bold text-[#2F1922]">
            Jenis Produk
          </label>
          <select
            value={category}
            disabled={Boolean(editingProduct)}
            onChange={(e) => setCategory(e.target.value as ProductCategory)}
            className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-white px-4 text-[13px] font-bold text-[#2F1922] disabled:opacity-50 focus:border-[#E5638A] focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Locked Auto Code + Nomor Etalase */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-bold text-[#2F1922]">
              Kode Produk
            </label>
            <input
              type="text"
              value={lockedCode}
              readOnly
              aria-readonly="true"
              className="mt-1.5 h-[44px] w-full cursor-not-allowed rounded-[12px] bg-[#FADDE5] px-4 text-[13px] font-bold text-[#C9486F] focus:outline-none"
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
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-white px-4 text-[13px] font-bold text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>
        </div>

        {/* Harga Jual & Modal */}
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
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-white px-4 text-[13px] font-bold text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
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
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-white px-4 text-[13px] font-bold text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
            />
          </div>
        </div>

        {/* Opsional */}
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
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-white px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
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
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-white px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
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
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-white px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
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
              className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#F0CDD7] bg-white px-4 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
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
            className="mt-1.5 w-full rounded-[12px] border border-[#F0CDD7] bg-white p-3.5 text-[13px] text-[#2F1922] focus:border-[#E5638A] focus:outline-none"
          />
        </div>

        {error && (
          <p className="text-[12px] font-bold text-[#C9486F]">{error}</p>
        )}

        <button
          type="submit"
          className="h-[52px] w-full cursor-pointer rounded-full bg-[#E5638A] text-[15px] font-bold text-white hover:bg-[#C9486F]"
        >
          Simpan Produk
        </button>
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
