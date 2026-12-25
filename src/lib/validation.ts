import { z } from "zod";
import { CATEGORIES } from "./types";

export const categorySchema = z.enum(
  CATEGORIES as [string, ...string[]]
);

export const loginSchema = z.object({
  username: z.string().trim().min(1).max(120),
  password: z.string().min(1).max(200),
});

export const createProductSchema = z.object({
  etalaseNumber: z.string().trim().min(1).max(10),
  category: categorySchema,
  name: z.string().trim().min(1).max(120),
  price: z.number().int().positive(),
  costPrice: z.number().int().min(0).default(0),
  size: z.string().trim().max(40).optional().nullable(),
  weightRange: z.string().trim().max(40).optional().nullable(),
  heightRange: z.string().trim().max(40).optional().nullable(),
  brand: z.string().trim().max(60).optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
  photos: z.array(z.string().min(1)).min(1).max(4),
});

export const updateProductSchema = createProductSchema
  .omit({ category: true })
  .partial();

export const markSoldSchema = z.object({
  soldPrice: z.number().int().min(0),
  note: z.string().trim().max(300).optional().nullable(),
});

export const expenseSchema = z.object({
  title: z.string().trim().min(1).max(160),
  amount: z.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const settingsSchema = z.object({
  whatsapp: z.string().trim().min(6).max(30).optional(),
  address: z.string().trim().min(1).max(200).optional(),
  mapsUrl: z.string().trim().url().max(400).optional(),
  aboutText: z.string().trim().min(1).max(1000).optional(),
  jastipText: z.string().trim().min(1).max(500).optional(),
  showTestimonials: z.boolean().optional(),
  rating: z.string().trim().max(20).optional(),
});

export const testimonialSchema = z.object({
  label: z.string().trim().min(1).max(100),
  imageUrl: z.string().optional().nullable(),
  visible: z.boolean().optional(),
});
