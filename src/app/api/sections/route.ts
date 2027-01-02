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
