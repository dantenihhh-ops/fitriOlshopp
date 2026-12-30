import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { parsePhotos, serializePhotos } from "@/lib/photos";
import { prisma } from "@/lib/prisma";
import { CATEGORY_PREFIX, ProductCategory } from "@/lib/types";
import { createProductSchema } from "@/lib/validation";

async function generateLockedCode(category: ProductCategory): Promise<string> {
  const prefix = CATEGORY_PREFIX[category];
  const existing = await prisma.product.findMany({
    where: { category },
    select: { code: true },
  });

  const used = new Set<number>();
  for (const row of existing) {
    if (row.code.startsWith(`${prefix}-`)) {
      const n = parseInt(row.code.slice(prefix.length + 1), 10);
      if (!Number.isNaN(n) && n > 0) used.add(n);
    }
  }

  let candidate = 1;
  while (used.has(candidate)) candidate += 1;
  return `${prefix}-${String(candidate).padStart(3, "0")}`;
}

export async function GET() {
  const { error } = await requireAdminSession();
  if (error) return error;

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({
    products: products.map((p) => ({
      ...p,
      photos: parsePhotos(p.photos),
      createdAt: p.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: Request) {
  const { error } = await requireAdminSession();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data produk tidak valid." },
        { status: 400 }
      );
    }

    const category = parsed.data.category as ProductCategory;
    // Server always generates and locks the product code (ignores any client-sent code).
    const code = await generateLockedCode(category);

    const created = await prisma.product.create({
      data: {
        etalaseNumber: parsed.data.etalaseNumber.trim().padStart(2, "0"),
        code,
        category,
        name: parsed.data.name,
        price: parsed.data.price,
        costPrice: parsed.data.costPrice,
        size: parsed.data.size || null,
        weightRange: parsed.data.weightRange || null,
        heightRange: parsed.data.heightRange || null,
        brand: parsed.data.brand || null,
        description: parsed.data.description || null,
        photos: serializePhotos(parsed.data.photos),
      },
    });

    return NextResponse.json(
      {
        product: {
          ...created,
          photos: parsePhotos(created.photos),
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan produk." },
      { status: 500 }
    );
  }
}
