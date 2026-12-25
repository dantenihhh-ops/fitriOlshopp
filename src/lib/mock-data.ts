import {
  ExpenseRecord,
  Product,
  SaleRecord,
  StoreSettings,
  Testimonial,
} from "./types";

function makePlaceholder(bg: string, label: string, ink = "#2F1922"): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
    <rect width="600" height="600" fill="${bg}"/>
    <text x="300" y="308" text-anchor="middle" fill="${ink}" font-family="Arial, sans-serif" font-size="24" font-weight="700">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-01",
    etalaseNumber: "01",
    code: "FTR-001",
    category: "Rajut",
    name: "Rajut Cream Oversize",
    price: 65000,
    costPrice: 30000,
    size: "M–L",
    weightRange: "45–60 kg",
    heightRange: "155–165 cm",
    brand: "Uniqlo",
    description:
      "Atasan rajut hangat warna cream dengan potongan santai dan nyaman untuk aktivitas harian.",
    photos: [
      makePlaceholder("#F8ECE4", "Rajut Cream Oversize", "#73535F"),
      makePlaceholder("#FADDE5", "Detail Rajut Depan", "#C9486F"),
      makePlaceholder("#F5C7D4", "Detail Rajut Belakang", "#2F1922"),
    ],
    createdAt: "2026-12-25T08:00:00.000Z",
  },
  {
    id: "prod-02",
    etalaseNumber: "02",
    code: "FTK-001",
    category: "Kemeja & Kaos",
    name: "Kemeja Floral Pastel",
    price: 55000,
    costPrice: 25000,
    size: "L",
    weightRange: "50–65 kg",
    heightRange: "155–165 cm",
    brand: "Zara",
    description:
      "Kemeja motif floral lembut bernuansa pastel, ringan dipakai dan mudah dipadukan dengan jeans.",
    photos: [
      makePlaceholder("#FADDE5", "Kemeja Floral Pastel", "#C9486F"),
      makePlaceholder("#F8ECE4", "Detail Motif Kemeja", "#73535F"),
    ],
    createdAt: "2026-12-24T10:00:00.000Z",
  },
  {
    id: "prod-03",
    etalaseNumber: "03",
    code: "FTJ-001",
    category: "Jeans",
    name: "Celana Jeans Wide",
    price: 85000,
    costPrice: 45000,
    size: "29",
    weightRange: "48–62 kg",
    heightRange: "158–168 cm",
    brand: "Levi's",
    description:
      "Celana jeans potongan wide leg yang rapi dan memberi kesan kaki jenjang.",
    photos: [
      makePlaceholder("#F8ECE4", "Celana Jeans Wide", "#73535F"),
      makePlaceholder("#F5C7D4", "Detail Saku & Pinggang", "#2F1922"),
    ],
    createdAt: "2026-12-23T15:30:00.000Z",
  },
  {
    id: "prod-04",
    etalaseNumber: "04",
    code: "FTC-001",
    category: "Cardigan",
    name: "Cardigan Knit Rose",
    price: 70000,
    costPrice: 35000,
    size: "All Size",
    weightRange: "45–60 kg",
    heightRange: "152–166 cm",
    brand: "H&M",
    description:
      "Cardigan knit warna rose lembut dengan kancing depan rapi, cocok untuk outer santai.",
    photos: [
      makePlaceholder("#F5C7D4", "Cardigan Knit Rose", "#2F1922"),
      makePlaceholder("#FADDE5", "Detail Kancing", "#C9486F"),
    ],
    createdAt: "2026-12-22T09:15:00.000Z",
  },
];

export const INITIAL_SALES: SaleRecord[] = [
  {
    id: "sale-1",
    code: "FTJ-002",
    etalaseNumber: "05",
    name: "Jeans Highwaist Vintage",
    category: "Jeans",
    listedPrice: 85000,
    soldPrice: 80000,
    costPrice: 45000,
    profit: 35000,
    soldAt: "2026-12-25T10:30:00.000Z",
    note: "COD area Wono",
  },
  {
    id: "sale-2",
    code: "FTR-003",
    etalaseNumber: "06",
    name: "Rajut Garis Pastel",
    category: "Rajut",
    listedPrice: 65000,
    soldPrice: 65000,
    costPrice: 30000,
    profit: 35000,
    soldAt: "2026-12-25T08:15:00.000Z",
    note: "Kirim J&T",
  },
  {
    id: "sale-3",
    code: "FTK-002",
    etalaseNumber: "07",
    name: "Kemeja Katun Cream",
    category: "Kemeja & Kaos",
    listedPrice: 55000,
    soldPrice: 50000,
    costPrice: 25000,
    profit: 25000,
    soldAt: "2026-12-22T14:20:00.000Z",
    note: "Ambil di tempat",
  },
  {
    id: "sale-4",
    code: "FTC-002",
    etalaseNumber: "08",
    name: "Cardigan Crop Pink",
    category: "Cardigan",
    listedPrice: 70000,
    soldPrice: 68000,
    costPrice: 32000,
    profit: 36000,
    soldAt: "2026-12-10T16:00:00.000Z",
    note: "Kirim POS",
  },
];

export const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: "exp-1",
    title: "Plastik packing & lakban",
    amount: 50000,
    date: "2026-12-25",
  },
  {
    id: "exp-2",
    title: "Ongkir ambil barang kulakan",
    amount: 35000,
    date: "2026-12-20",
  },
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: "testi-1",
    label: "Chat Testimoni 1",
    visible: true,
  },
  {
    id: "testi-2",
    label: "Chat Testimoni 2",
    visible: true,
  },
  {
    id: "testi-3",
    label: "Chat Testimoni 3",
    visible: true,
  },
];

export const INITIAL_SETTINGS: StoreSettings = {
  whatsapp: "081234567890",
  address: "Area Sekitaran Daerah Wono",
  mapsUrl: "https://maps.google.com/?q=Wono",
  aboutText:
    "Fitri Olshop menyediakan kemeja, kaos, rajut, cardigan, dan celana jeans siap pakai. Setiap barang hanya tersedia satu pcs — bisa dinegosiasikan langsung bersama admin melalui WhatsApp atau dilihat langsung di lokasi.",
  jastipText:
    "Titipkan baju preloved kamu di Fitri Olshop dan kami bantu pasarkan hingga terjual.",
  showTestimonials: true,
  rating: "5.0 / 5.0",
};

export const CATEGORY_COVERS: { name: "Rajut" | "Jeans" | "Kemeja & Kaos" | "Cardigan"; bg: string; text: string }[] = [
  { name: "Rajut", bg: "#FADDE5", text: "#73535F" },
  { name: "Jeans", bg: "#F5C7D4", text: "#2F1922" },
  { name: "Kemeja & Kaos", bg: "#F8ECE4", text: "#73535F" },
  { name: "Cardigan", bg: "#FADDE5", text: "#73535F" },
];
