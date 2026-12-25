import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { markSoldSchema } from "@/lib/validation";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = markSoldSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Harga deal tidak valid." },
      { status: 400 }
    );
  }

  try {
    const sale = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id } });
      if (!product) return null;

      const createdSale = await tx.saleRecord.create({
        data: {
          code: product.code,
          etalaseNumber: product.etalaseNumber,
          name: product.name,
          category: product.category,
          listedPrice: product.price,
          soldPrice: parsed.data.soldPrice,
          costPrice: product.costPrice,
          profit: parsed.data.soldPrice - product.costPrice,
          note: parsed.data.note || null,
        },
      });

      await tx.product.delete({ where: { id } });
      return createdSale;
    });

    if (!sale) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      sale: { ...sale, soldAt: sale.soldAt.toISOString() },
    });
  } catch (err) {
    console.error("Mark sold error:", err);
    return NextResponse.json(
      { error: "Gagal mencatat penjualan." },
      { status: 500 }
    );
  }
}
