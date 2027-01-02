import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getServerSession } from "@/lib/auth/session";

export async function GET() {
  try {
    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ success: true, sections: {} });
    }

    const { data, error } = await supabase
      .from("site_sections")
      .select("section_key, image_url");

    if (error) {
      // Gracefully fall back if table hasn't been created yet
      return NextResponse.json({ success: true, sections: {} });
    }

    const sections: Record<string, string> = {};
    for (const row of data || []) {
      sections[row.section_key] = row.image_url;
    }

    return NextResponse.json({ success: true, sections });
  } catch {
    return NextResponse.json({ success: true, sections: {} });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Admin session required." },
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
    const { section_key, image_url } = body;

    if (!section_key || !image_url) {
      return NextResponse.json(
        { success: false, error: "section_key and image_url are required." },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("site_sections")
      .upsert(
        {
          section_key,
          image_url: image_url.trim(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "section_key" }
      );

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update section image.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Admin session required." },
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

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const sectionKey = (formData.get("section_key") as string | null) || "section";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No image file provided." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileExt = file.name.split(".").pop() || "jpg";
    const filePath = `sections/${sectionKey}-${Date.now()}.${fileExt}`;

    const { data, error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(filePath, buffer, {
        contentType: file.type || "image/jpeg",
        cacheControl: "3600",
        upsert: true,
      });

    let finalUrl = "";
    if (!uploadError && data) {
      const { data: publicUrlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);
      finalUrl = publicUrlData?.publicUrl || "";
    } else {
      // Fallback to base64 data URL if storage bucket is not provisioned
      const base64 = buffer.toString("base64");
      finalUrl = `data:${file.type || "image/jpeg"};base64,${base64}`;
    }

    // Also persist in site_sections table immediately
    const { error: dbError } = await supabase
      .from("site_sections")
      .upsert(
        {
          section_key: sectionKey,
          image_url: finalUrl,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "section_key" }
      );

    if (dbError) {
      return NextResponse.json(
        { success: false, error: dbError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, url: finalUrl });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to upload section image.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
