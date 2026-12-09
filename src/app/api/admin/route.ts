import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getServerSession } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Admin session required. Please sign in again." },
        { status: 401 }
      );
    }

    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Server database configuration missing." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { action } = body;

    // -------------------------------------------------------------------------
    // 1. ORDERS
    // -------------------------------------------------------------------------
    if (action === "fetch-orders") {
      const { data: orders, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, orders: [], error: error.message });
      }

      const mapped = (orders || []).map((o: any) => ({
        id: o.id,
        orderNumber: o.order_number,
        customerName: o.customer_name,
        customerEmail: o.customer_email,
        customerPhone: o.customer_phone,
        shippingAddress: o.shipping_address,
        city: o.city,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        orderStatus: o.order_status,
        subtotal: Number(o.subtotal),
        shippingFee: Number(o.shipping_fee),
        discountAmount: Number(o.discount_amount),
        grandTotal: Number(o.grand_total),
        isGuest: o.is_guest,
        createdAt: o.created_at,
        items: (o.order_items || []).map((it: any) => ({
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
      }));

      return NextResponse.json({ success: true, orders: mapped });
    }

    if (action === "update-order-status") {
      const { orderId, orderStatus, paymentStatus } = body;
      const updatePayload: any = {};
      if (orderStatus) updatePayload.order_status = orderStatus;
      if (paymentStatus) updatePayload.payment_status = paymentStatus;

      const { error } = await supabase
        .from("orders")
        .update(updatePayload)
        .eq("id", orderId);

      return NextResponse.json({ success: !error, error: error?.message });
    }

    if (action === "delete-order") {
      const { orderId } = body;
      const { error } = await supabase.from("orders").delete().eq("id", orderId);
      return NextResponse.json({ success: !error, error: error?.message });
    }

    // -------------------------------------------------------------------------
    // 2. PRODUCTS
    // -------------------------------------------------------------------------
    if (action === "fetch-products") {
      const { data: products, error } = await supabase
        .from("products")
        .select("*, categories(slug, name), product_images(url, display_order)")
        .order("created_at", { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, products: [], error: error.message });
      }

      const mapped = (products || []).map((p: any) => ({
        id: p.id,
        sku: p.sku,
        slug: p.slug,
        name: p.name,
        subtitle: p.subtitle,
        description: p.description,
        price: Number(p.price),
        compareAtPrice: p.compare_at_price ? Number(p.compare_at_price) : null,
        stock: p.stock,
        categorySlug: p.categories?.slug || "women",
        categoryName: p.categories?.name || "Women",
        colorName: p.color_name,
        colorHex: p.color_hex,
        fabric: p.fabric,
        isOnSale: p.is_on_sale,
        saleDiscountPercent: p.sale_discount_percent || 0,
        sizeInventory: p.size_inventory || {},
        isNewArrival: p.is_new_arrival,
        isBestSeller: p.is_best_seller,
        images: (p.product_images || [])
          .sort((a: any, b: any) => a.display_order - b.display_order)
          .map((img: any) => img.url),
      }));

      return NextResponse.json({ success: true, products: mapped });
    }

    if (action === "save-product") {
      const input = body.input;
      const { data: catData, error: catErr } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", input.categorySlug)
        .single();

      if (catErr || !catData) {
        return NextResponse.json({ success: false, error: "Invalid category selected" });
      }

      const productPayload = {
        sku: String(input.sku || "").trim(),
        slug: String(input.slug || "").trim().toLowerCase(),
        name: String(input.name || "").trim(),
        subtitle: input.subtitle || null,
        description: input.description || null,
        category_id: catData.id,
        price: input.price,
        compare_at_price: input.compareAtPrice || null,
        stock: input.stock,
        color_name: input.colorName || "Ivory Sand",
        color_hex: input.colorHex || "#F7F1E8",
        fabric: input.fabric || "Pure Combed Cotton",
        is_new_arrival: Boolean(input.isNewArrival),
        is_best_seller: Boolean(input.isBestSeller),
        is_on_sale: Boolean(input.isOnSale),
        sale_discount_percent: Number(input.saleDiscountPercent) || 0,
        size_inventory: input.sizeInventory || {},
      };

      let productId = input.id;
      if (productId) {
        const { error: updErr } = await supabase
          .from("products")
          .update(productPayload)
          .eq("id", productId);
        if (updErr) return NextResponse.json({ success: false, error: updErr.message });
      } else {
        const { data: newProd, error: insErr } = await supabase
          .from("products")
          .insert(productPayload)
          .select("id")
          .single();
        if (insErr) return NextResponse.json({ success: false, error: insErr.message });
        productId = newProd.id;
      }

      if (productId && Array.isArray(input.images) && input.images.length > 0) {
        await supabase.from("product_images").delete().eq("product_id", productId);

        const imgRows = input.images.map((url: string, idx: number) => ({
          product_id: productId,
          url: url.trim(),
          display_order: idx,
          is_primary: idx === 0,
        }));

        await supabase.from("product_images").insert(imgRows);
      }

      return NextResponse.json({ success: true });
    }

    if (action === "delete-product") {
      const { productId } = body;
      const { error } = await supabase.from("products").delete().eq("id", productId);
      return NextResponse.json({ success: !error, error: error?.message });
    }

    // -------------------------------------------------------------------------
    // 3. USERS
    // -------------------------------------------------------------------------
    if (action === "fetch-users") {
      const { data: users, error } = await supabase
        .from("profiles")
        .select("*, user_measurements(*)")
        .order("created_at", { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, users: [], error: error.message });
      }

      const mapped = (users || []).map((u: any) => {
        const m = u.user_measurements?.[0];
        return {
          id: u.id,
          email: u.email,
          fullName: u.full_name,
          phone: u.phone,
          role: u.role,
          createdAt: u.created_at,
          measurements: m
            ? {
                bust: m.bust,
                waist: m.waist,
                hip: m.hip,
                shirtLength: m.shirt_length,
              }
            : undefined,
        };
      });

      return NextResponse.json({ success: true, users: mapped });
    }

    if (action === "update-user-role") {
      const { userId, newRole } = body;
      const { error } = await supabase
        .from("profiles")
        .update({ role: newRole })
        .eq("id", userId);
      return NextResponse.json({ success: !error, error: error?.message });
    }

    // -------------------------------------------------------------------------
    // 4. PROMO CODES
    // -------------------------------------------------------------------------
    if (action === "fetch-promos") {
      const { data, error } = await supabase
        .from("promo_codes")
        .select("*")
        .order("created_at", { ascending: false });

      return NextResponse.json({
        success: !error,
        promos: data || [],
        error: error?.message,
      });
    }

    if (action === "create-promo") {
      const { code, discount_percent, min_order_amount } = body;
      const { error } = await supabase.from("promo_codes").insert({
        code: String(code || "").trim().toUpperCase(),
        discount_percent: Number(discount_percent) || 10,
        min_order_amount: Number(min_order_amount) || 0,
        is_active: true,
      });
      return NextResponse.json({ success: !error, error: error?.message });
    }

    if (action === "toggle-promo") {
      const { id, is_active } = body;
      const { error } = await supabase
        .from("promo_codes")
        .update({ is_active: Boolean(is_active) })
        .eq("id", id);
      return NextResponse.json({ success: !error, error: error?.message });
    }

    if (action === "delete-promo") {
      const { id } = body;
      const { error } = await supabase.from("promo_codes").delete().eq("id", id);
      return NextResponse.json({ success: !error, error: error?.message });
    }

    return NextResponse.json({ success: false, error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    console.error("Admin API error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
