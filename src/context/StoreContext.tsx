"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  INITIAL_EXPENSES,
  INITIAL_PRODUCTS,
  INITIAL_SALES,
  INITIAL_SETTINGS,
  INITIAL_TESTIMONIALS,
} from "@/lib/mock-data";
import {
  ExpenseRecord,
  Product,
  ProductCategory,
  SaleRecord,
  StoreSettings,
  Testimonial,
} from "@/lib/types";
import { generateNextProductCode } from "@/lib/utils";

interface NewProductInput {
  etalaseNumber: string;
  category: ProductCategory;
  name: string;
  price: number;
  costPrice: number;
  size?: string;
  weightRange?: string;
  heightRange?: string;
  brand?: string;
  description?: string;
  photos: string[];
}

interface StoreContextValue {
  products: Product[];
  sales: SaleRecord[];
  expenses: ExpenseRecord[];
  testimonials: Testimonial[];
  settings: StoreSettings;
  isAdminLoggedIn: boolean;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;
  addProduct: (input: NewProductInput) => Product;
  updateProduct: (id: string, input: Partial<NewProductInput>) => void;
  deleteProduct: (id: string) => void;
  markProductSold: (id: string, soldPrice: number, note?: string) => void;
  addExpense: (title: string, amount: number, date?: string) => void;
  deleteExpense: (id: string) => void;
  updateSettings: (next: Partial<StoreSettings>) => void;
  toggleTestimonial: (id: string) => void;
  addTestimonial: (label: string, imageUrl?: string) => void;
  deleteTestimonial: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEY = "fitri-olshop-state-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [sales, setSales] = useState<SaleRecord[]>(INITIAL_SALES);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
  const [testimonials, setTestimonials] =
    useState<Testimonial[]>(INITIAL_TESTIMONIALS);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.products)) setProducts(parsed.products);
        if (Array.isArray(parsed.sales)) setSales(parsed.sales);
        if (Array.isArray(parsed.expenses)) setExpenses(parsed.expenses);
        if (Array.isArray(parsed.testimonials))
          setTestimonials(parsed.testimonials);
        if (parsed.settings) setSettings(parsed.settings);
        if (typeof parsed.isAdminLoggedIn === "boolean")
          setIsAdminLoggedIn(parsed.isAdminLoggedIn);
      }
    } catch {
      // Ignore corrupt localStorage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          products,
          sales,
          expenses,
          testimonials,
          settings,
          isAdminLoggedIn,
        })
      );
    } catch {
      // Ignore quota errors in prototype mode
    }
  }, [
    hydrated,
    products,
    sales,
    expenses,
    testimonials,
    settings,
    isAdminLoggedIn,
  ]);

  const loginAdmin = (username: string, password: string) => {
    if (username.trim().length > 0 && password.trim().length >= 4) {
      setIsAdminLoggedIn(true);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => setIsAdminLoggedIn(false);

  const addProduct = (input: NewProductInput): Product => {
    const code = generateNextProductCode(input.category, products);
    const created: Product = {
      id: `prod-${Date.now()}`,
      etalaseNumber: input.etalaseNumber.trim().padStart(2, "0"),
      code,
      category: input.category,
      name: input.name.trim() || `${input.category} Pilihan`,
      price: input.price,
      costPrice: input.costPrice,
      size: input.size?.trim() || undefined,
      weightRange: input.weightRange?.trim() || undefined,
      heightRange: input.heightRange?.trim() || undefined,
      brand: input.brand?.trim() || undefined,
      description: input.description?.trim() || undefined,
      photos: input.photos.slice(0, 4),
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [created, ...prev]);
    return created;
  };

  const updateProduct = (id: string, input: Partial<NewProductInput>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        // NOTE: product code stays locked unless category changes? Even safer:
        // keep code locked so admin can never manually override it.
        return {
          ...p,
          etalaseNumber: input.etalaseNumber
            ? input.etalaseNumber.trim().padStart(2, "0")
            : p.etalaseNumber,
          name: input.name ?? p.name,
          price: input.price ?? p.price,
          costPrice: input.costPrice ?? p.costPrice,
          size: input.size !== undefined ? input.size.trim() || undefined : p.size,
          weightRange:
            input.weightRange !== undefined
              ? input.weightRange.trim() || undefined
              : p.weightRange,
          heightRange:
            input.heightRange !== undefined
              ? input.heightRange.trim() || undefined
              : p.heightRange,
          brand:
            input.brand !== undefined ? input.brand.trim() || undefined : p.brand,
          description:
            input.description !== undefined
              ? input.description.trim() || undefined
              : p.description,
          photos: input.photos ? input.photos.slice(0, 4) : p.photos,
        };
      })
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const markProductSold = (id: string, soldPrice: number, note?: string) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;

    const record: SaleRecord = {
      id: `sale-${Date.now()}`,
      code: target.code,
      etalaseNumber: target.etalaseNumber,
      name: target.name,
      category: target.category,
      listedPrice: target.price,
      soldPrice,
      costPrice: target.costPrice,
      profit: soldPrice - target.costPrice,
      soldAt: new Date().toISOString(),
      note: note?.trim() || undefined,
    };

    // Remove from public catalog (frees product code for reuse!)
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setSales((prev) => [record, ...prev]);
  };

  const addExpense = (title: string, amount: number, date?: string) => {
    const record: ExpenseRecord = {
      id: `exp-${Date.now()}`,
      title: title.trim(),
      amount,
      date: date || new Date().toISOString().slice(0, 10),
    };
    setExpenses((prev) => [record, ...prev]);
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const updateSettings = (next: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...next }));
  };

  const toggleTestimonial = (id: string) => {
    setTestimonials((prev) =>
      prev.map((t) => (t.id === id ? { ...t, visible: !t.visible } : t))
    );
  };

  const addTestimonial = (label: string, imageUrl?: string) => {
    setTestimonials((prev) => [
      ...prev,
      { id: `testi-${Date.now()}`, label, imageUrl, visible: true },
    ]);
  };

  const deleteTestimonial = (id: string) => {
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        sales,
        expenses,
        testimonials,
        settings,
        isAdminLoggedIn,
        loginAdmin,
        logoutAdmin,
        addProduct,
        updateProduct,
        deleteProduct,
        markProductSold,
        addExpense,
        deleteExpense,
        updateSettings,
        toggleTestimonial,
        addTestimonial,
        deleteTestimonial,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
