import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { INITIAL_SETTINGS } from "@/lib/mock-data";
import { prisma } from "@/lib/prisma";
import { settingsSchema } from "@/lib/validation";

export async function GET() {
  const { error } = await requireAdminSession();
  if (error) return error;

  const settings = await prisma.storeSettings.findUnique({
    where: { id: "default" },
  });
  return NextResponse.json({ settings: settings ?? INITIAL_SETTINGS });
}

export async function PATCH(req: Request) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Pengaturan tidak valid." },
      { status: 400 }
    );
  }

  const updated = await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: parsed.data,
    create: {
      id: "default",
      ...INITIAL_SETTINGS,
      ...parsed.data,
    },
  });
  return NextResponse.json({ settings: updated });
}
