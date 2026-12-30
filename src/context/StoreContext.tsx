"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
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
  authChecked: boolean;
  loginAdmin: (username: string, password: string) => Promise<boolean>;
  logoutAdmin: () => Promise<void>;
  addProduct: (input: NewProductInput) => void;
  updateProduct: (id: string, input: Partial<NewProductInput>) => void;
  deleteProduct: (id: string) => void;
  markProductSold: (id: string, soldPrice: number, note?: string) => void;
  addExpense: (title: string, amount: number, date?: string) => void;
  deleteExpense: (id: string) => void;
  resetReports: () => Promise<boolean>;
  updateSettings: (next: Partial<StoreSettings>) => void;
  toggleTestimonial: (id: string) => void;
  addTestimonial: (label: string, imageUrl?: string) => void;
  deleteTestimonial: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const SYNC_CHANNEL = "fitri-olshop-sync";
const POLL_INTERVAL_MS = 10_000;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [sales, setSales] = useState<SaleRecord[]>(INITIAL_SALES);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
  const [testimonials, setTestimonials] =
    useState<Testimonial[]>(INITIAL_TESTIMONIALS);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const isAdminRef = useRef(false);
  isAdminRef.current = isAdminLoggedIn;

  const notifySync = useCallback(() => {
    try {
      channelRef.current?.postMessage({ type: "refresh", ts: Date.now() });
    } catch {
      // Ignore BroadcastChannel errors
    }
  }, []);

  const loadPublicData = useCallback(async () => {
    try {
      const res = await fetch("/api/public/store", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.testimonials)) setTestimonials(data.testimonials);
      if (data.settings) setSettings(data.settings);
    } catch {
      // Keep current state on transient network hiccups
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
      // Ignore transient errors
    }
  }, []);

  const refreshActive = useCallback(async () => {
    if (isAdminRef.current) {
      await loadAdminData();
    } else {
      await loadPublicData();
    }
  }, [loadAdminData, loadPublicData]);

  // Initial load & auth verification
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

  // Cross-tab realtime sync + lightweight polling + focus refresh
  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("BroadcastChannel" in window) {
      const ch = new BroadcastChannel(SYNC_CHANNEL);
      channelRef.current = ch;
      ch.onmessage = () => {
        void refreshActive();
      };
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void refreshActive();
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshActive();
      }
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      channelRef.current?.close();
      channelRef.current = null;
    };
  }, [refreshActive]);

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
      notifySync();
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
      notifySync();
    }
  };

  // --- Optimistic Mutations (instant UI, synced to server + broadcast) ---

  const addProduct = (input: NewProductInput) => {
    const tempId = `temp-${Date.now()}`;
    const optimistic: Product = {
      id: tempId,
      etalaseNumber: input.etalaseNumber.trim().padStart(2, "0"),
      code: generateNextProductCode(input.category, products),
      category: input.category,
      name: input.name,
      price: input.price,
      costPrice: input.costPrice,
      size: input.size,
      weightRange: input.weightRange,
      heightRange: input.heightRange,
      brand: input.brand,
      description: input.description,
      photos: input.photos.slice(0, 4),
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [optimistic, ...prev]);

    void (async () => {
      try {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error("fail");
        const data = await res.json();
        if (data.product) {
          setProducts((prev) =>
            prev.map((p) => (p.id === tempId ? data.product : p))
          );
        }
        notifySync();
      } catch {
        setProducts((prev) => prev.filter((p) => p.id !== tempId));
      }
    })();
  };

  const updateProduct = (id: string, input: Partial<NewProductInput>) => {
    const snapshot = products;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...input,
              etalaseNumber: input.etalaseNumber
                ? input.etalaseNumber.trim().padStart(2, "0")
                : p.etalaseNumber,
            }
          : p
      )
    );

    void (async () => {
      try {
        const res = await fetch(`/api/admin/products/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error("fail");
        const data = await res.json();
        if (data.product) {
          setProducts((prev) =>
            prev.map((p) => (p.id === id ? data.product : p))
          );
        }
        notifySync();
      } catch {
        setProducts(snapshot);
      }
    })();
  };

  const deleteProduct = (id: string) => {
    const snapshot = products;
    setProducts((prev) => prev.filter((p) => p.id !== id));

    void (async () => {
      try {
        const res = await fetch(`/api/admin/products/${id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("fail");
        notifySync();
      } catch {
        setProducts(snapshot);
      }
    })();
  };

  const markProductSold = (id: string, soldPrice: number, note?: string) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;

    const prevProducts = products;
    const prevSales = sales;
    const tempSaleId = `temp-sale-${Date.now()}`;
    const optimisticSale: SaleRecord = {
      id: tempSaleId,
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

    setProducts((prev) => prev.filter((p) => p.id !== id));
    setSales((prev) => [optimisticSale, ...prev]);

    void (async () => {
      try {
        const res = await fetch(`/api/admin/products/${id}/sold`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ soldPrice, note }),
        });
        if (!res.ok) throw new Error("fail");
        const data = await res.json();
        if (data.sale) {
          setSales((prev) =>
            prev.map((s) => (s.id === tempSaleId ? data.sale : s))
          );
        }
        notifySync();
      } catch {
        setProducts(prevProducts);
        setSales(prevSales);
      }
    })();
  };

  const addExpense = (title: string, amount: number, date?: string) => {
    const tempId = `temp-exp-${Date.now()}`;
    const finalDate = date || new Date().toISOString().slice(0, 10);
    setExpenses((prev) => [{ id: tempId, title, amount, date: finalDate }, ...prev]);

    void (async () => {
      try {
        const res = await fetch("/api/admin/expenses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, amount, date: finalDate }),
        });
        if (!res.ok) throw new Error("fail");
        const data = await res.json();
        if (data.expense) {
          setExpenses((prev) =>
            prev.map((e) => (e.id === tempId ? data.expense : e))
          );
        }
        notifySync();
      } catch {
        setExpenses((prev) => prev.filter((e) => e.id !== tempId));
      }
    })();
  };

  const deleteExpense = (id: string) => {
    const snapshot = expenses;
    setExpenses((prev) => prev.filter((e) => e.id !== id));

    void (async () => {
      try {
        const res = await fetch(`/api/admin/expenses/${id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("fail");
        notifySync();
      } catch {
        setExpenses(snapshot);
      }
    })();
  };

  const resetReports = async (): Promise<boolean> => {
    const prevSales = sales;
    const prevExpenses = expenses;
    setSales([]);
    setExpenses([]);

    try {
      const res = await fetch("/api/admin/reports/reset", {
        method: "DELETE",
      });
      if (!res.ok) {
        setSales(prevSales);
        setExpenses(prevExpenses);
        return false;
      }
      notifySync();
      return true;
    } catch {
      setSales(prevSales);
      setExpenses(prevExpenses);
      return false;
    }
  };

  const updateSettings = (next: Partial<StoreSettings>) => {
    const snapshot = settings;
    setSettings((prev) => ({ ...prev, ...next }));

    void (async () => {
      try {
        const res = await fetch("/api/admin/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next),
        });
        if (!res.ok) throw new Error("fail");
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
        notifySync();
      } catch {
        setSettings(snapshot);
      }
    })();
  };

  const toggleTestimonial = (id: string) => {
    const current = testimonials.find((t) => t.id === id);
    if (!current) return;
    const snapshot = testimonials;
    const nextVisible = !current.visible;
    setTestimonials((prev) =>
      prev.map((t) => (t.id === id ? { ...t, visible: nextVisible } : t))
    );

    void (async () => {
      try {
        const res = await fetch(`/api/admin/testimonials/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ visible: nextVisible }),
        });
        if (!res.ok) throw new Error("fail");
        notifySync();
      } catch {
        setTestimonials(snapshot);
      }
    })();
  };

  const addTestimonial = (label: string, imageUrl?: string) => {
    const tempId = `temp-testi-${Date.now()}`;
    setTestimonials((prev) => [
      { id: tempId, label, imageUrl, visible: true },
      ...prev,
    ]);

    void (async () => {
      try {
        const res = await fetch("/api/admin/testimonials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ label, imageUrl, visible: true }),
        });
        if (!res.ok) throw new Error("fail");
        const data = await res.json();
        if (data.testimonial) {
          setTestimonials((prev) =>
            prev.map((t) => (t.id === tempId ? data.testimonial : t))
          );
        }
        notifySync();
      } catch {
        setTestimonials((prev) => prev.filter((t) => t.id !== tempId));
      }
    })();
  };

  const deleteTestimonial = (id: string) => {
    const snapshot = testimonials;
    setTestimonials((prev) => prev.filter((t) => t.id !== id));

    void (async () => {
      try {
        const res = await fetch(`/api/admin/testimonials/${id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("fail");
        notifySync();
      } catch {
        setTestimonials(snapshot);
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
        resetReports,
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
