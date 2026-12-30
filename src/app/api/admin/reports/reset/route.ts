import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE() {
  const { error } = await requireAdminSession();
  if (error) return error;

  try {
    await prisma.$transaction([
      prisma.saleRecord.deleteMany(),
      prisma.expenseRecord.deleteMany(),
    ]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Reset reports error:", err);
    return NextResponse.json(
      { error: "Gagal mereset laporan keuangan." },
      { status: 500 }
    );
  }
}
