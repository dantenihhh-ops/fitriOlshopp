import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { error } = await requireAdminSession();
  if (error) return error;

  const sales = await prisma.saleRecord.findMany({
    orderBy: { soldAt: "desc" },
  });
  return NextResponse.json({
    sales: sales.map((s) => ({ ...s, soldAt: s.soldAt.toISOString() })),
  });
}
