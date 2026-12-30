import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { parsePhotos, serializePhotos } from "@/lib/photos";
import { prisma } from "@/lib/prisma";
import { updateProductSchema } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = updateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data produk tidak valid." },
      { status: 400 }
    );
  }

  try {
    // Code & category remain locked on update.
    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(parsed.data.etalaseNumber !== undefined
          ? { etalaseNumber: parsed.data.etalaseNumber.trim().padStart(2, "0") }
          : {}),
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.price !== undefined ? { price: parsed.data.price } : {}),
        ...(parsed.data.costPrice !== undefined
          ? { costPrice: parsed.data.costPrice }
          : {}),
        ...(parsed.data.size !== undefined
          ? { size: parsed.data.size || null }
          : {}),
        ...(parsed.data.weightRange !== undefined
          ? { weightRange: parsed.data.weightRange || null }
          : {}),
        ...(parsed.data.heightRange !== undefined
          ? { heightRange: parsed.data.heightRange || null }
          : {}),
        ...(parsed.data.brand !== undefined
          ? { brand: parsed.data.brand || null }
          : {}),
        ...(parsed.data.description !== undefined
          ? { description: parsed.data.description || null }
          : {}),
        ...(parsed.data.photos !== undefined
          ? { photos: serializePhotos(parsed.data.photos) }
          : {}),
      },
    });
    return NextResponse.json({
      product: {
        ...updated,
        photos: parsePhotos(updated.photos),
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Produk tidak ditemukan." },
      { status: 404 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { id } = await context.params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Produk tidak ditemukan." },
      { status: 404 }
    );
  }
}
