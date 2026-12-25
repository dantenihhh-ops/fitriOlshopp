import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { testimonialSchema } from "@/lib/validation";

export async function GET() {
  const { error } = await requireAdminSession();
  if (error) return error;

  const testimonials = await prisma.testimonial.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ testimonials });
}

export async function POST(req: Request) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const body = await req.json();
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data testimoni tidak valid." },
      { status: 400 }
    );
  }

  const created = await prisma.testimonial.create({
    data: {
      label: parsed.data.label,
      imageUrl: parsed.data.imageUrl || null,
      visible: parsed.data.visible ?? true,
    },
  });
  return NextResponse.json({ testimonial: created }, { status: 201 });
}
