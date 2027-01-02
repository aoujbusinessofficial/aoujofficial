import { isSupabaseConfigured } from "@/lib/supabase/client";
import { allProducts as mockProducts } from "@/data/products";

export interface AdminProductInput {
  id?: string;
  sku: string;
  slug: string;
  name: string;
  subtitle?: string;
  description?: string;
  categorySlug: "women" | "girls" | "family";
  price: number;
  compareAtPrice?: number;
  stock: number;
  colorName?: string;
  colorHex?: string;
  fabric?: string;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isOnSale?: boolean;
  isHidden?: boolean;
  saleDiscountPercent?: number;
  sizeInventory?: Record<string, number>;
  images: string[];
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  grandTotal: number;
  isGuest: boolean;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    productImage: string | null;
    unitPrice: number;
    quantity: number;
    selectedWomanSize: string | null;
    selectedGirlSize: string | null;
    isCustomSize: boolean;
    customMeasurements: any;
    lineTotal: number;
  }>;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
  avatarUrl?: string;
  createdAt: string;
  measurements?: {
    bust?: string;
    waist?: string;
    hip?: string;
    shirtLength?: string;
  };
}

async function callAdminApi(action: string, payload: Record<string, any> = {}) {
  const res = await fetch("/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });

  if (res.status === 401 && typeof window !== "undefined") {
    // Session cookie missing or expired - prompt fresh sign-in
    console.warn("Admin session expired or missing. Redirecting to login...");
  }

  return await res.json();
}

// -----------------------------------------------------------------------------
// ADMIN AUTH VERIFICATION
// -----------------------------------------------------------------------------
export const verifyAdminUser = async (
  email: string
): Promise<{ isAdmin: boolean; profile?: AdminUser; error?: string }> => {
  if (!isSupabaseConfigured) {
    if (email.toLowerCase().includes("admin")) {
      return {
        isAdmin: true,
        profile: {
          id: "local-admin",
          email,
          fullName: "Atelier Administrator",
          phone: "+92 300 0000000",
          role: "ADMIN",
          createdAt: new Date().toISOString(),
        },
      };
    }
    return { isAdmin: false, error: "Database not configured" };
  }

  try {
    const res = await callAdminApi("fetch-users");
    if (!res.success) {
      return { isAdmin: false, error: res.error || "Unauthorized" };
    }
    const found = (res.users || []).find(
      (u: AdminUser) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found || found.role !== "ADMIN") {
      return { isAdmin: false, error: "Access Denied: Admin role required." };
    }
    return { isAdmin: true, profile: found };
  } catch (err: any) {
    return { isAdmin: false, error: err.message || "Verification failed" };
  }
};

// -----------------------------------------------------------------------------
// ORDERS MANAGEMENT
// -----------------------------------------------------------------------------
export const fetchAllOrders = async (): Promise<AdminOrder[]> => {
  if (!isSupabaseConfigured) {
    try {
      const local = JSON.parse(localStorage.getItem("aouj_local_orders") || "[]");
      return local.map((o: any, idx: number) => ({
        id: `local-${idx}`,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        customerEmail: o.customerEmail || null,
        customerPhone: o.customerPhone,
        shippingAddress: o.customerAddress,
        city: o.customerCity,
        paymentMethod: o.paymentMethod,
        paymentStatus: "PENDING",
        orderStatus: "PENDING",
        subtotal: o.subtotal,
        shippingFee: o.shippingFee,
        discountAmount: o.discountAmount || 0,
        grandTotal: o.grandTotal,
        isGuest: o.isGuest,
        createdAt: o.createdAt || new Date().toISOString(),
        items: (o.items || []).map((it: any, iIdx: number) => ({
          id: `item-${iIdx}`,
          productName: it.name,
          productImage: it.image,
          unitPrice: it.price,
          quantity: it.quantity,
          selectedWomanSize: it.womanSize || null,
          selectedGirlSize: it.girlSize || null,
          isCustomSize: Boolean(it.isCustomSize),
          customMeasurements: it.customMeasurements || null,
          lineTotal: it.price * it.quantity,
        })),
      }));
    } catch {
      return [];
    }
  }

  try {
    const res = await callAdminApi("fetch-orders");
    return res.orders || [];
  } catch (e) {
    console.error("Admin fetch orders exception:", e);
    return [];
  }
};

export const updateOrderStatus = async (
  orderId: string,
  orderStatus: string,
  paymentStatus?: string
): Promise<boolean> => {
  if (!isSupabaseConfigured) return true;
  try {
    const res = await callAdminApi("update-order-status", {
      orderId,
      orderStatus,
      paymentStatus,
    });
    return Boolean(res.success);
  } catch {
    return false;
  }
};

export const deleteOrder = async (orderId: string): Promise<boolean> => {
  if (!isSupabaseConfigured) return true;
  try {
    const res = await callAdminApi("delete-order", { orderId });
    return Boolean(res.success);
  } catch {
    return false;
  }
};

// -----------------------------------------------------------------------------
// PRODUCTS MANAGEMENT
// -----------------------------------------------------------------------------
export const fetchAllAdminProducts = async () => {
  if (!isSupabaseConfigured) {
    return mockProducts.map((p) => ({
      id: p.id,
      sku: p.id.toUpperCase(),
      slug: p.id,
      name: p.name,
      subtitle: p.description.slice(0, 60) + "...",
      price: p.price,
      compareAtPrice: p.originalPrice || null,
      stock: 25,
      categorySlug: p.category,
      isOnSale: p.badge === "SALE",
      isNewArrival: p.badge === "NEW",
      isBestSeller: p.badge === "BEST SELLER",
      images: p.images,
    }));
  }

  try {
    const res = await callAdminApi("fetch-products");
    return res.products || [];
  } catch (e) {
    console.error("Admin fetch products exception:", e);
    return [];
  }
};

export const createOrUpdateProduct = async (
  input: AdminProductInput
): Promise<{ success: boolean; error?: string }> => {
  if (!isSupabaseConfigured) return { success: false, error: "Database not connected" };

  try {
    const res = await callAdminApi("save-product", { input });
    return { success: Boolean(res.success), error: res.error };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

export const deleteProduct = async (productId: string): Promise<boolean> => {
  if (!isSupabaseConfigured) return false;
  try {
    const res = await callAdminApi("delete-product", { productId });
    return Boolean(res.success);
  } catch {
    return false;
  }
};

export const toggleProductVisibility = async (
  productId: string,
  isHidden: boolean
): Promise<{ success: boolean; error?: string }> => {
  if (!isSupabaseConfigured) return { success: false, error: "Database not connected" };
  try {
    const res = await callAdminApi("toggle-product-visibility", { productId, isHidden });
    return { success: Boolean(res.success), error: res.error };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

// -----------------------------------------------------------------------------
// CLIENT PROFILES MANAGEMENT
// -----------------------------------------------------------------------------
export const fetchAllUsers = async (): Promise<AdminUser[]> => {
  if (!isSupabaseConfigured) return [];
  try {
    const res = await callAdminApi("fetch-users");
    return res.users || [];
  } catch {
    return [];
  }
};

export const updateUserRole = async (
  userId: string,
  newRole: "CUSTOMER" | "ADMIN"
): Promise<boolean> => {
  if (!isSupabaseConfigured) return false;
  try {
    const res = await callAdminApi("update-user-role", { userId, newRole });
    return Boolean(res.success);
  } catch {
    return false;
  }
};

// -----------------------------------------------------------------------------
// PROMO CODES MANAGEMENT (ADMIN)
// -----------------------------------------------------------------------------
export const fetchAllPromos = async () => {
  if (!isSupabaseConfigured) return [];
  try {
    const res = await callAdminApi("fetch-promos");
    return res.promos || [];
  } catch {
    return [];
  }
};

export const createPromoCode = async (payload: {
  code: string;
  discount_percent: number;
  min_order_amount: number;
}): Promise<{ success: boolean; error?: string }> => {
  if (!isSupabaseConfigured) return { success: true };
  try {
    const res = await callAdminApi("create-promo", payload);
    return { success: Boolean(res.success), error: res.error };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

export const togglePromoStatus = async (id: string, is_active: boolean): Promise<boolean> => {
  if (!isSupabaseConfigured) return true;
  try {
    const res = await callAdminApi("toggle-promo", { id, is_active });
    return Boolean(res.success);
  } catch {
    return false;
  }
};

export const deletePromoCode = async (id: string): Promise<boolean> => {
  if (!isSupabaseConfigured) return true;
  try {
    const res = await callAdminApi("delete-promo", { id });
    return Boolean(res.success);
  } catch {
    return false;
  }
};

// -----------------------------------------------------------------------------
// DYNAMIC PROMO CODE VALIDATION (PUBLIC CHECKOUT)
// -----------------------------------------------------------------------------
export interface PromoValidationResult {
  valid: boolean;
  code?: string;
  discountPercent?: number;
  discountAmount?: number;
  minOrderAmount?: number;
  error?: string;
}

export const validatePromoCode = async (
  inputCode: string,
  subtotal: number
): Promise<PromoValidationResult> => {
  const cleaned = inputCode.trim().toUpperCase();
  if (!cleaned) {
    return { valid: false, error: "Please enter a promotional privilege code." };
  }

  // 1. Query secure Server API
  if (isSupabaseConfigured) {
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "validate-promo", code: cleaned }),
      });
      const result = await res.json();

      if (result.success && result.promo) {
        const data = result.promo;
        const percent = Number(data.discount_percent) || 0;
        const minOrder = Number(data.min_order_amount) || 0;

        if (subtotal < minOrder) {
          return {
            valid: false,
            error: `Minimum order of Rs. ${minOrder.toLocaleString()} required to apply code ${data.code}.`,
          };
        }

        const discountAmount = Math.round(subtotal * (percent / 100));
        return {
          valid: true,
          code: data.code,
          discountPercent: percent,
          discountAmount,
          minOrderAmount: minOrder,
        };
      }
    } catch (e) {
      console.error("Promo validation error:", e);
    }
  }

  // 2. Check Local Storage fallback
  try {
    if (typeof window !== "undefined") {
      const localPromos = JSON.parse(localStorage.getItem("aouj_local_promos") || "[]");
      const found = localPromos.find(
        (p: any) => p.code?.toUpperCase() === cleaned && p.is_active !== false
      );
      if (found) {
        const percent = Number(found.discount_percent) || 0;
        const minOrder = Number(found.min_order_amount) || 0;
        if (subtotal < minOrder) {
          return {
            valid: false,
            error: `Minimum order of Rs. ${minOrder.toLocaleString()} required to apply code ${found.code}.`,
          };
        }
        const discountAmount = Math.round(subtotal * (percent / 100));
        return {
          valid: true,
          code: found.code,
          discountPercent: percent,
          discountAmount,
          minOrderAmount: minOrder,
        };
      }
    }
  } catch {
    // ignore
  }

  // 3. Dynamic numeric pattern in code (e.g. AOUJ25 -> 25%)
  const numberMatch = cleaned.match(/(\d+)/);
  if (numberMatch) {
    const parsedPercent = parseInt(numberMatch[1], 10);
    if (parsedPercent > 0 && parsedPercent <= 90) {
      const discountAmount = Math.round(subtotal * (parsedPercent / 100));
      return {
        valid: true,
        code: cleaned,
        discountPercent: parsedPercent,
        discountAmount,
        minOrderAmount: 0,
      };
    }
  }

  if (cleaned === "AOUJ10" || cleaned === "WELCOME10") {
    const discountAmount = Math.round(subtotal * 0.1);
    return {
      valid: true,
      code: cleaned,
      discountPercent: 10,
      discountAmount,
      minOrderAmount: 0,
    };
  }

  return {
    valid: false,
    error: `Invalid privilege code "${cleaned}". Please check the code and try again.`,
  };
};
