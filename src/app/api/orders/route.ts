import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getServerSession } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Server database configuration missing." },
        { status: 500 }
      );
    }

    // -------------------------------------------------------------------------
    // 1. PLACE ORDER
    // -------------------------------------------------------------------------
    if (action === "place-order") {
      const orderNumber = String(body.orderNumber || "").trim();
      const params = body.params || {};

      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          order_number: orderNumber,
          user_id: params.userId || null,
          is_guest: Boolean(params.isGuest),
          customer_name: String(params.customerName || "").trim(),
          customer_email: params.customerEmail?.trim() || null,
          customer_phone: String(params.customerPhone || "").trim(),
          shipping_address: String(params.customerAddress || "").trim(),
          city: String(params.customerCity || "").trim(),
          province: params.customerProvince || "Punjab",
          postal_code: params.customerPostalCode || null,
          order_notes: params.orderNotes || null,
          payment_method: params.paymentMethod || "COD",
          payment_status: "PENDING",
          order_status: "PENDING",
          subtotal: Number(params.subtotal || 0),
          shipping_fee: Number(params.shippingFee || 0),
          discount_amount: Number(params.discountAmount || 0),
          grand_total: Number(params.grandTotal || 0),
        })
        .select("id")
        .single();

      if (orderError) {
        return NextResponse.json({ success: false, orderNumber, error: orderError.message });
      }

      const orderId = orderData?.id;
      if (orderId && Array.isArray(params.items) && params.items.length > 0) {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const orderItemsData = params.items.map((item: any) => {
          const hasValidUuid = item.productId && uuidRegex.test(item.productId);
          return {
            order_id: orderId,
            product_id: hasValidUuid ? item.productId : null,
            product_name: item.name,
            product_image: item.image || null,
            unit_price: item.price,
            quantity: item.quantity,
            selected_woman_size:
              item.womanSize || (item.category === "women" ? item.sizeDescription : null),
            selected_girl_size:
              item.girlSize || (item.category === "girls" ? item.sizeDescription : null),
            is_custom_size: Boolean(item.isCustomSize),
            custom_measurements: item.customMeasurements ? item.customMeasurements : null,
            line_total: item.price * item.quantity,
          };
        });

        await supabase.from("order_items").insert(orderItemsData);
      }

      return NextResponse.json({ success: true, orderNumber, orderId });
    }

    // -------------------------------------------------------------------------
    // 2. TRACK ORDER (By Order Number + Optional Phone verification)
    // -------------------------------------------------------------------------
    if (action === "track-order") {
      const queryOrder = String(body.orderNumber || "").trim().toUpperCase();
      const phoneInput = String(body.phone || "").trim();

      if (!queryOrder) {
        return NextResponse.json({ success: false, error: "Order number is required." });
      }

      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .ilike("order_number", queryOrder)
        .single();

      if (error || !data) {
        return NextResponse.json({ success: false, error: "Order not found." });
      }

      if (
        phoneInput &&
        !String(data.customer_phone || "")
          .replace(/\D/g, "")
          .includes(phoneInput.replace(/\D/g, ""))
      ) {
        return NextResponse.json({
          success: false,
          error: "Order found, but phone number does not match order record. Please verify.",
        });
      }

      return NextResponse.json({
        success: true,
        order: {
          id: data.id,
          orderNumber: data.order_number,
          customerName: data.customer_name,
          customerEmail: data.customer_email,
          customerPhone: data.customer_phone,
          shippingAddress: data.shipping_address,
          city: data.city,
          paymentMethod: data.payment_method,
          paymentStatus: data.payment_status,
          orderStatus: data.order_status,
          subtotal: Number(data.subtotal),
          shippingFee: Number(data.shipping_fee),
          discountAmount: Number(data.discount_amount),
          grandTotal: Number(data.grand_total),
          isGuest: data.is_guest,
          createdAt: data.created_at,
          items: (data.order_items || []).map((it: any) => ({
            id: it.id,
            productName: it.product_name,
            productImage: it.product_image,
            unitPrice: Number(it.unit_price),
            quantity: it.quantity,
            selectedWomanSize: it.selected_woman_size,
            selectedGirlSize: it.selected_girl_size,
            isCustomSize: it.is_custom_size,
            customMeasurements: it.custom_measurements,
            lineTotal: Number(it.line_total),
          })),
        },
      });
    }

    // -------------------------------------------------------------------------
    // 3. GET USER ORDERS (Authenticated user's own orders)
    // -------------------------------------------------------------------------
    if (action === "my-orders") {
      const session = await getServerSession();
      if (!session) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }

      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("customer_email", session.email)
        .order("created_at", { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, error: error.message });
      }

      return NextResponse.json({ success: true, orders: data || [] });
    }

    // -------------------------------------------------------------------------
    // 4. VALIDATE PROMO CODE
    // -------------------------------------------------------------------------
    if (action === "validate-promo") {
      const code = String(body.code || "").trim().toUpperCase();
      if (!code) {
        return NextResponse.json({ success: false, error: "Promo code is required." });
      }

      const { data, error } = await supabase
        .from("promo_codes")
        .select("code, discount_percent, min_order_amount, is_active")
        .ilike("code", code)
        .eq("is_active", true)
        .maybeSingle();

      if (error || !data) {
        return NextResponse.json({ success: false, error: "Invalid or inactive promo code." });
      }

      return NextResponse.json({ success: true, promo: data });
    }

    return NextResponse.json({ success: false, error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    console.error("Orders API error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
