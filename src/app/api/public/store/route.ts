import { NextResponse } from "next/server";
import { INITIAL_SETTINGS } from "@/lib/mock-data";
import { parsePhotos } from "@/lib/photos";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [products, settings, testimonials] = await Promise.all([
      prisma.product.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          etalaseNumber: true,
          category: true,
          name: true,
          price: true,
          size: true,
          weightRange: true,
          heightRange: true,
          brand: true,
          description: true,
          photos: true,
          createdAt: true,
          // NOTE: code & costPrice are intentionally NOT exposed publicly!
        },
      }),
      prisma.storeSettings.findUnique({ where: { id: "default" } }),
      prisma.testimonial.findMany({
        where: { visible: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      products: products.map((p) => ({
        ...p,
        photos: parsePhotos(p.photos),
        code: "",
        costPrice: 0,
        createdAt: p.createdAt.toISOString(),
      })),
      settings: settings ?? INITIAL_SETTINGS,
      testimonials,
    });
  } catch (err) {
    console.error("Public store fetch error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data toko." },
      { status: 500 }
    );
  }
}
