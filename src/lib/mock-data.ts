import {
  ExpenseRecord,
  Product,
  SaleRecord,
  StoreSettings,
  Testimonial,
} from "./types";

// All store data starts empty. Only storefront About/info defaults are kept.
export const INITIAL_PRODUCTS: Product[] = [];
export const INITIAL_SALES: SaleRecord[] = [];
export const INITIAL_EXPENSES: ExpenseRecord[] = [];
export const INITIAL_TESTIMONIALS: Testimonial[] = [];

export const INITIAL_SETTINGS: StoreSettings = {
  whatsapp: "081234567890",
  address: "Area Sekitaran Daerah Wono",
  mapsUrl: "https://maps.app.goo.gl/2z794w9DjtBPDcYW7",
  aboutText:
    "Fitri Olshop menyediakan kemeja, kaos, rajut, cardigan, dan celana jeans siap pakai. Setiap barang hanya tersedia satu pcs, bisa dinegosiasikan langsung bersama admin melalui WhatsApp atau dilihat langsung di lokasi.",
  jastipText:
    "Titipkan baju preloved kamu di Fitri Olshop dan kami bantu pasarkan hingga terjual.",
  showTestimonials: true,
  rating: "5.0 / 5.0",
};

export const CATEGORY_COVERS: {
  name: "Rajut" | "Jeans" | "Kemeja & Kaos" | "Cardigan";
  bg: string;
  text: string;
}[] = [
  { name: "Rajut", bg: "#FADDE5", text: "#73535F" },
  { name: "Jeans", bg: "#F5C7D4", text: "#2F1922" },
  { name: "Kemeja & Kaos", bg: "#F8ECE4", text: "#73535F" },
  { name: "Cardigan", bg: "#FADDE5", text: "#73535F" },
];
