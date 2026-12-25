export type ProductCategory = "Rajut" | "Jeans" | "Kemeja & Kaos" | "Cardigan";

export const CATEGORIES: ProductCategory[] = [
  "Rajut",
  "Jeans",
  "Kemeja & Kaos",
  "Cardigan",
];

export const CATEGORY_PREFIX: Record<ProductCategory, string> = {
  Rajut: "FTR",
  Jeans: "FTJ",
  "Kemeja & Kaos": "FTK",
  Cardigan: "FTC",
};

export interface Product {
  id: string;
  etalaseNumber: string; // e.g. "01", "02" (shown to customers)
  code: string; // e.g. "FTR-001" (locked, admin only)
  category: ProductCategory;
  name: string;
  price: number;
  costPrice: number; // private (admin only)
  size?: string;
  weightRange?: string; // BB
  heightRange?: string; // TB
  brand?: string;
  description?: string;
  photos: string[]; // 1..4 URLs / data URLs
  createdAt: string;
}

export interface SaleRecord {
  id: string;
  code: string;
  etalaseNumber: string;
  name: string;
  category: ProductCategory;
  listedPrice: number;
  soldPrice: number; // final negotiated price
  costPrice: number;
  profit: number;
  soldAt: string; // ISO date
  note?: string;
}

export interface ExpenseRecord {
  id: string;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

export interface Testimonial {
  id: string;
  label: string;
  imageUrl?: string;
  visible: boolean;
}

export interface StoreSettings {
  whatsapp: string;
  address: string;
  mapsUrl: string;
  aboutText: string;
  jastipText: string;
  showTestimonials: boolean;
  rating: string;
}

export type ReportPeriod = "harian" | "mingguan" | "bulanan" | "tahunan";
