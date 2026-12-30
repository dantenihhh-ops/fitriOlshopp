"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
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
  authChecked: boolean;
  loginAdmin: (username: string, password: string) => Promise<boolean>;
  logoutAdmin: () => Promise<void>;
  addProduct: (input: NewProductInput) => void;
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

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [sales, setSales] = useState<SaleRecord[]>(INITIAL_SALES);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
  const [testimonials, setTestimonials] =
    useState<Testimonial[]>(INITIAL_TESTIMONIALS);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const loadPublicData = useCallback(async () => {
    try {
      const res = await fetch("/api/public/store", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.testimonials)) setTestimonials(data.testimonials);
      if (data.settings) setSettings(data.settings);
    } catch {
      // Keep default empty state + About text when database is not configured yet
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    try {
      const [pRes, sRes, eRes, tRes, stRes] = await Promise.all([
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/admin/sales", { cache: "no-store" }),
        fetch("/api/admin/expenses", { cache: "no-store" }),
        fetch("/api/admin/testimonials", { cache: "no-store" }),
        fetch("/api/admin/settings", { cache: "no-store" }),
      ]);
      if (pRes.ok) {
        const d = await pRes.json();
        if (Array.isArray(d.products)) setProducts(d.products);
      }
      if (sRes.ok) {
        const d = await sRes.json();
        if (Array.isArray(d.sales)) setSales(d.sales);
      }
      if (eRes.ok) {
        const d = await eRes.json();
        if (Array.isArray(d.expenses)) setExpenses(d.expenses);
      }
      if (tRes.ok) {
        const d = await tRes.json();
        if (Array.isArray(d.testimonials)) setTestimonials(d.testimonials);
      }
      if (stRes.ok) {
        const d = await stRes.json();
        if (d.settings) setSettings(d.settings);
      }
    } catch {
      // Ignore fetch errors
    }
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        await loadPublicData();
        const authRes = await fetch("/api/auth/me", { cache: "no-store" });
        if (authRes.ok) {
          setIsAdminLoggedIn(true);
          await loadAdminData();
        } else {
          setIsAdminLoggedIn(false);
        }
      } catch {
        setIsAdminLoggedIn(false);
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [loadPublicData, loadAdminData]);

  const loginAdmin = async (
    username: string,
    password: string
  ): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) return false;
      setIsAdminLoggedIn(true);
      setAuthChecked(true);
      await loadAdminData();
      return true;
    } catch {
      return false;
    }
  };

  const logoutAdmin = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setIsAdminLoggedIn(false);
      setSales([]);
      setExpenses([]);
      await loadPublicData();
    }
  };

  const addProduct = (input: NewProductInput) => {
    void (async () => {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.product) setProducts((prev) => [data.product, ...prev]);
      }
    })();
  };

  const updateProduct = (id: string, input: Partial<NewProductInput>) => {
    void (async () => {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.product) {
          setProducts((prev) =>
            prev.map((p) => (p.id === id ? data.product : p))
          );
        }
      }
    })();
  };

  const deleteProduct = (id: string) => {
    void (async () => {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      }
    })();
  };

  const markProductSold = (id: string, soldPrice: number, note?: string) => {
    void (async () => {
      const res = await fetch(`/api/admin/products/${id}/sold`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ soldPrice, note }),
      });
      if (res.ok) {
        const data = await res.json();
        setProducts((prev) => prev.filter((p) => p.id !== id));
        if (data.sale) setSales((prev) => [data.sale, ...prev]);
      }
    })();
  };

  const addExpense = (title: string, amount: number, date?: string) => {
    void (async () => {
      const res = await fetch("/api/admin/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, amount, date }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.expense) setExpenses((prev) => [data.expense, ...prev]);
      }
    })();
  };

  const deleteExpense = (id: string) => {
    void (async () => {
      const res = await fetch(`/api/admin/expenses/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setExpenses((prev) => prev.filter((e) => e.id !== id));
      }
    })();
  };

  const updateSettings = (next: Partial<StoreSettings>) => {
    void (async () => {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
      }
    })();
  };

  const toggleTestimonial = (id: string) => {
    const current = testimonials.find((t) => t.id === id);
    if (!current) return;
    void (async () => {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visible: !current.visible }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.testimonial) {
          setTestimonials((prev) =>
            prev.map((t) => (t.id === id ? data.testimonial : t))
          );
        }
      }
    })();
  };

  const addTestimonial = (label: string, imageUrl?: string) => {
    void (async () => {
      const res = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, imageUrl, visible: true }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.testimonial) {
          setTestimonials((prev) => [data.testimonial, ...prev]);
        }
      }
    })();
  };

  const deleteTestimonial = (id: string) => {
    void (async () => {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setTestimonials((prev) => prev.filter((t) => t.id !== id));
      }
    })();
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
        authChecked,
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
