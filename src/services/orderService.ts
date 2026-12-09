import { isSupabaseConfigured } from "@/lib/supabase/client";
import { CartItem } from "@/context/CartContext";

export interface CreateOrderParams {
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  customerCity: string;
  customerProvince?: string;
  customerPostalCode?: string;
  customerAddress: string;
  orderNotes?: string;
  paymentMethod: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  grandTotal: number;
  isGuest: boolean;
  userId?: string | null;
  items: CartItem[];
}

export interface PlacedOrderResult {
  success: boolean;
  orderNumber: string;
  orderId?: string;
  error?: string;
}

export const generateOrderNumber = (): string => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `AOUJ-${dateStr}-${randomPart}`;
};

export const placeOrder = async (
  params: CreateOrderParams
): Promise<PlacedOrderResult> => {
  const orderNumber = generateOrderNumber();

  // If Supabase is configured, persist via secure Server API
  if (isSupabaseConfigured) {
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "place-order",
          orderNumber,
          params,
        }),
      });
      const result = await res.json();

      if (!result.success) {
        console.error("Order creation error:", result.error);
        return { success: false, orderNumber, error: result.error };
      }

      // Dispatch Real Order Confirmation Receipt Email
      if (params.customerEmail) {
        try {
          await fetch("/api/send-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: params.customerEmail.trim(),
              type: "ORDER_CONFIRMATION",
              data: {
                orderNumber,
                customerName: params.customerName,
                shippingAddress: params.customerAddress,
                city: params.customerCity,
                paymentMethod: params.paymentMethod,
                grandTotal: params.grandTotal,
                items: params.items,
              },
            }),
          });
        } catch (mailErr) {
          console.warn("Order confirmation email notice:", mailErr);
        }
      }

      return { success: true, orderNumber, orderId: result.orderId };
    } catch (err: any) {
      console.error("Failed to place order via server:", err);
      return { success: false, orderNumber, error: err.message };
    }
  }

  // Local storage fallback
  try {
    const localOrders = JSON.parse(localStorage.getItem("aouj_local_orders") || "[]");
    localOrders.unshift({
      orderNumber,
      createdAt: new Date().toISOString(),
      ...params,
    });
    localStorage.setItem("aouj_local_orders", JSON.stringify(localOrders));

    if (params.customerEmail) {
      try {
        await fetch("/api/send-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: params.customerEmail.trim(),
            type: "ORDER_CONFIRMATION",
            data: {
              orderNumber,
              customerName: params.customerName,
              shippingAddress: params.customerAddress,
              city: params.customerCity,
              paymentMethod: params.paymentMethod,
              grandTotal: params.grandTotal,
              items: params.items,
            },
          }),
        });
      } catch {}
    }
  } catch (e) {
    console.error("Local storage order save error", e);
  }

  return { success: true, orderNumber };
};
