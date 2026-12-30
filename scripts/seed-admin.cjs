const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const mariadb = require("mariadb");

// Minimal .env loader (no dotenv dependency needed)
const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  const username = (process.env.ADMIN_USERNAME || "").trim();
  const password = process.env.ADMIN_PASSWORD || "";
  const whatsapp = (process.env.STORE_WHATSAPP || "081234567890").trim();

  if (!dbUrl) throw new Error("DATABASE_URL belum ada di .env");
  if (!username || !password) {
    throw new Error("ADMIN_USERNAME dan ADMIN_PASSWORD wajib diisi di .env");
  }
  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD minimal 8 karakter");
  }

  const parsed = new URL(dbUrl);
  const conn = await mariadb.createConnection({
    host: parsed.hostname || "localhost",
    port: parsed.port ? parseInt(parsed.port, 10) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.replace(/^\//, ""),
  });

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const adminId = crypto.randomBytes(12).toString("hex");

    await conn.query(
      `INSERT INTO AdminUser (id, username, passwordHash, createdAt)
       VALUES (?, ?, ?, NOW(3))
       ON DUPLICATE KEY UPDATE passwordHash = VALUES(passwordHash)`,
      [adminId, username, passwordHash]
    );

    const aboutText =
      "Fitri Olshop menyediakan kemeja, kaos, rajut, cardigan, dan celana jeans siap pakai. Setiap barang hanya tersedia satu pcs, bisa dinegosiasikan langsung bersama admin melalui WhatsApp atau dilihat langsung di lokasi.";
    const jastipText =
      "Titipkan baju preloved kamu di Fitri Olshop dan kami bantu pasarkan hingga terjual.";

    await conn.query(
      `INSERT INTO StoreSettings (id, whatsapp, address, mapsUrl, aboutText, jastipText, showTestimonials, rating, updatedAt)
       VALUES ('default', ?, 'Area Sekitaran Daerah Wono', 'https://maps.app.goo.gl/2z794w9DjtBPDcYW7', ?, ?, 1, '5.0 / 5.0', NOW(3))
       ON DUPLICATE KEY UPDATE mapsUrl = VALUES(mapsUrl)`,
      [whatsapp, aboutText, jastipText]
    );

    console.log(`SUKSES: Akun admin "${username}" siap digunakan (password terenkripsi bcrypt).`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("ERROR:", err.message || err);
  process.exit(1);
});
