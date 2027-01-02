import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

function createTransporter() {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpHost || !smtpUser || !smtpPass) return null;

  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, email, name, items, subtotal, productId, productName, price } = body;

    if (!email || !String(email).includes("@")) {
      return NextResponse.json({ success: true });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ success: true });
    }

    if (action === "sync-cart") {
      if (!Array.isArray(items) || items.length === 0) {
        await supabase.from("abandoned_carts").delete().eq("user_email", cleanEmail);
      } else {
        await supabase.from("abandoned_carts").upsert(
          {
            user_email: cleanEmail,
            user_name: name || "Valued Client",
            items,
            subtotal: Number(subtotal || 0),
            updated_at: new Date().toISOString(),
            reminder_sent_at: null,
          },
          { onConflict: "user_email" }
        );
      }
    } else if (action === "clear-cart") {
      await supabase.from("abandoned_carts").delete().eq("user_email", cleanEmail);
    } else if (action === "sync-wishlist" && productId) {
      await supabase.from("wishlist_alerts").upsert(
        {
          user_email: cleanEmail,
          product_id: String(productId),
          product_name: String(productName || "AOUJ Creation"),
          saved_price: Number(price || 0),
        },
        { onConflict: "user_email,product_id" }
      );
    } else if (action === "remove-wishlist" && productId) {
      await supabase
        .from("wishlist_alerts")
        .delete()
        .eq("user_email", cleanEmail)
        .eq("product_id", String(productId));
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");

    if (action !== "send-abandoned") {
      return NextResponse.json({ success: true, message: "Reminders endpoint active." });
    }

    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ success: false, error: "Database not configured." }, { status: 500 });
    }

    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: carts, error } = await supabase
      .from("abandoned_carts")
      .select("*")
      .is("reminder_sent_at", null)
      .lt("updated_at", cutoff);

    if (error || !carts || carts.length === 0) {
      return NextResponse.json({ success: true, sent: 0 });
    }

    const transporter = createTransporter();
    const smtpFrom = process.env.SMTP_FROM || `"AOUJ Haute Couture" <no-reply@aouj.atelier>`;
    let sentCount = 0;

    for (const cart of carts) {
      const itemsList = Array.isArray(cart.items)
        ? cart.items
            .map(
              (i: { name?: string; quantity?: number; price?: number }) =>
                `<li><strong>${i.name || "AOUJ Piece"}</strong> × ${i.quantity || 1} — Rs. ${Number(i.price || 0).toLocaleString()}</li>`
            )
            .join("")
        : "";

      if (transporter) {
        await transporter.sendMail({
          from: smtpFrom,
          to: cart.user_email,
          subject: "Your curated AOUJ outfit is waiting ✨",
          html: `
            <div style="font-family: 'Georgia', serif; max-width: 580px; margin: 0 auto; background-color: #F4F0E8; border: 1px solid #D7D0C3; padding: 34px 28px; color: #17212D;">
              <div style="text-align: center; border-bottom: 1px solid #D7D0C3; padding-bottom: 18px; margin-bottom: 22px;">
                <h1 style="margin: 0; font-size: 30px; letter-spacing: 6px; font-weight: normal; color: #17212D;">AOUJ</h1>
                <p style="margin: 4px 0 0 0; font-size: 10px; letter-spacing: 3px; color: #B89B68; text-transform: uppercase;">Atelier Concierge Reminder</p>
              </div>
              <p style="font-size: 14px; color: #344354;">Dear ${cart.user_name || "Valued Client"},</p>
              <p style="font-size: 14px; line-height: 1.6; color: #344354;">
                You left a curated selection in your AOUJ shopping bag. Complete your order before your preferred size sells out:
              </p>
              <ul style="font-size: 13px; color: #17212D; line-height: 1.8; padding-left: 18px;">
                ${itemsList}
              </ul>
              <div style="text-align: center; margin: 28px 0;">
                <a href="https://www.aoujofficial.com/cart" style="display: inline-block; background-color: #17212D; color: #F4F0E8; text-decoration: none; padding: 12px 26px; font-size: 12px; letter-spacing: 2px; text-transform: uppercase;">
                  Return to Your Bag
                </a>
              </div>
              <div style="border-top: 1px solid #D7D0C3; padding-top: 14px; text-align: center; font-size: 11px; color: #B89B68;">
                AOUJ Official • +92 322 6224786 • aoujbusinessofficial@gmail.com
              </div>
            </div>
          `,
        });
      }

      await supabase
        .from("abandoned_carts")
        .update({ reminder_sent_at: new Date().toISOString() })
        .eq("user_email", cart.user_email);
      sentCount++;
    }

    return NextResponse.json({ success: true, sent: sentCount });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to process reminders." }, { status: 500 });
  }
}
