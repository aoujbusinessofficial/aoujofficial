import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, productName, size, email } = body;

    if (!productId || !email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const supabase = createAdminSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("stock_alerts").insert({
        product_id: String(productId),
        product_name: String(productName || "AOUJ Creation"),
        size: size ? String(size) : null,
        email: String(email).trim().toLowerCase(),
      });

      if (error) {
        console.warn("stock_alerts insert notice:", error.message);
      }
    }

    return NextResponse.json({
      success: true,
      message: "You will be notified as soon as this piece is restocked.",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not register stock alert." },
      { status: 500 }
    );
  }
}
