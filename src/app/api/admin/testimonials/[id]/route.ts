import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { id } = await context.params;
  const body = (await req.json()) as { visible?: boolean };
  if (typeof body.visible !== "boolean") {
    return NextResponse.json({ error: "Input tidak valid." }, { status: 400 });
  }

  try {
    const updated = await prisma.testimonial.update({
      where: { id },
      data: { visible: body.visible },
    });
    return NextResponse.json({ testimonial: updated });
  } catch {
    return NextResponse.json(
      { error: "Testimoni tidak ditemukan." },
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
    await prisma.testimonial.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Testimoni tidak ditemukan." },
      { status: 404 }
    );
  }
}
