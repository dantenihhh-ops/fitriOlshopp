import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error(
      "ADMIN_USERNAME dan ADMIN_PASSWORD wajib diisi di file .env sebelum menjalankan seed."
    );
  }

  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD minimal 8 karakter agar aman.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.adminUser.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });

  // Only default About / store info is seeded. Products, sales, expenses & testimonials stay empty.
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      whatsapp: process.env.STORE_WHATSAPP?.trim() || "081234567890",
      address: "Area Sekitaran Daerah Wono",
      mapsUrl: "https://maps.app.goo.gl/2z794w9DjtBPDcYW7",
      aboutText:
        "Fitri Olshop menyediakan kemeja, kaos, rajut, cardigan, dan celana jeans siap pakai. Setiap barang hanya tersedia satu pcs, bisa dinegosiasikan langsung bersama admin melalui WhatsApp atau dilihat langsung di lokasi.",
      jastipText:
        "Titipkan baju preloved kamu di Fitri Olshop dan kami bantu pasarkan hingga terjual.",
      showTestimonials: true,
      rating: "5.0 / 5.0",
    },
  });

  console.log(`Seed selesai. Akun admin "${username}" siap digunakan (password terenkripsi bcrypt).`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
