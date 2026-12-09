import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  try {
    const productId = req.nextUrl.searchParams.get("productId");
    if (!productId) {
      return NextResponse.json({ success: false, reviews: [] });
    }

    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ success: false, reviews: [] });
    }

    const { data, error } = await supabase
      .from("product_reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ success: false, reviews: [] });
    }

    return NextResponse.json({ success: true, reviews: data || [] });
  } catch {
    return NextResponse.json({ success: false, reviews: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, authorName, city, rating, title, comment } = body;

    if (!productId || !authorName || !title || !comment) {
      return NextResponse.json(
        { success: false, error: "Missing required review fields." },
        { status: 400 }
      );
    }

    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ success: false, error: "Database unavailable." }, { status: 500 });
    }

    const { data, error } = await supabase
      .from("product_reviews")
      .insert({
        product_id: String(productId),
        author_name: String(authorName).trim(),
        city: city ? String(city).trim() : "Pakistan",
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        title: String(title).trim(),
        comment: String(comment).trim(),
        is_verified: true,
        helpful_count: 0,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, helpfulCount } = body;

    if (!id) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ success: false }, { status: 500 });
    }

    await supabase
      .from("product_reviews")
      .update({ helpful_count: Number(helpfulCount) || 0 })
      .eq("id", String(id));

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
