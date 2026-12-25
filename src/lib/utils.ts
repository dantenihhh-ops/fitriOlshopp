import { CATEGORY_PREFIX, Product, ProductCategory } from "./types";

export function formatRupiah(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

export function formatCompactRupiah(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return `${value < 0 ? "-" : ""}Rp ${(abs / 1_000_000).toFixed(2).replace(".", ",")}jt`;
  }
  if (abs >= 1_000) {
    return `${value < 0 ? "-" : ""}Rp ${Math.round(abs / 1_000)}k`;
  }
  return formatRupiah(value);
}

/**
 * Generates the next automatic product code (e.g. FTJ-001)
 * by reusing the lowest unused positive integer in that category.
 */
export function generateNextProductCode(
  category: ProductCategory,
  existingProducts: Product[]
): string {
  const prefix = CATEGORY_PREFIX[category];
  const usedNumbers = new Set<number>();

  for (const p of existingProducts) {
    if (p.category === category && p.code.startsWith(`${prefix}-`)) {
      const num = parseInt(p.code.slice(prefix.length + 1), 10);
      if (!Number.isNaN(num) && num > 0) {
        usedNumbers.add(num);
      }
    }
  }

  let candidate = 1;
  while (usedNumbers.has(candidate)) {
    candidate += 1;
  }
  return `${prefix}-${String(candidate).padStart(3, "0")}`;
}

/**
 * Suggests the lowest unused Etalase number (e.g. "01", "02").
 */
export function suggestNextEtalaseNumber(existingProducts: Product[]): string {
  const used = new Set<number>();
  for (const p of existingProducts) {
    const n = parseInt(p.etalaseNumber, 10);
    if (!Number.isNaN(n) && n > 0) {
      used.add(n);
    }
  }
  let candidate = 1;
  while (used.has(candidate)) {
    candidate += 1;
  }
  return String(candidate).padStart(2, "0");
}

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function buildProductWhatsAppUrl(
  whatsapp: string,
  product: Product,
  originUrl?: string
): string {
  const phone = normalizeWhatsappNumber(whatsapp);
  const link = originUrl
    ? `${originUrl}/produk/${product.id}`
    : `/produk/${product.id}`;
  const lines = [
    `Halo admin Fitri Olshop, saya tertarik dengan produk:`,
    `- Nomor: ${product.etalaseNumber}`,
    `- Nama: ${product.name}`,
    `- Jenis: ${product.category}`,
    product.size ? `- Size: ${product.size}` : null,
    `- Harga: ${formatRupiah(product.price)}`,
    `- Link: ${link}`,
    "",
    "Apakah masih tersedia dan bisa nego?",
  ].filter(Boolean);

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildGeneralWhatsAppUrl(whatsapp: string, message: string): string {
  const phone = normalizeWhatsappNumber(whatsapp);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function getProductSizeSummary(product: Product): string {
  const parts: string[] = [];
  if (product.size) parts.push(`Size ${product.size}`);
  if (product.weightRange) parts.push(`BB ${product.weightRange}`);
  else if (product.heightRange) parts.push(`TB ${product.heightRange}`);
  return parts.length > 0 ? parts.join(" · ") : product.category;
}
