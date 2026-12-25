import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expenseSchema } from "@/lib/validation";

export async function GET() {
  const { error } = await requireAdminSession();
  if (error) return error;

  const expenses = await prisma.expenseRecord.findMany({
    orderBy: { date: "desc" },
  });
  return NextResponse.json({ expenses });
}

export async function POST(req: Request) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const body = await req.json();
  const parsed = expenseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data pengeluaran tidak valid." },
      { status: 400 }
    );
  }

  const created = await prisma.expenseRecord.create({
    data: {
      title: parsed.data.title,
      amount: parsed.data.amount,
      date: parsed.data.date || new Date().toISOString().slice(0, 10),
    },
  });
  return NextResponse.json({ expense: created }, { status: 201 });
}
