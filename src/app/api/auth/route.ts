import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hashPassword, verifyPassword, generateOTP } from "@/lib/auth/crypto";
import {
  getServerSession,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth/session";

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
    // 1. LOGIN
    // -------------------------------------------------------------------------
    if (action === "login") {
      const cleanEmail = String(body.email || "").trim().toLowerCase();
      const passwordInput = String(body.password || "");

      if (!cleanEmail || !passwordInput) {
        return NextResponse.json(
          { success: false, error: "Email and password are required." },
          { status: 400 }
        );
      }

      const { data: user, error } = await supabase
        .from("profiles")
        .select("*, user_measurements(*)")
        .eq("email", cleanEmail)
        .single();

      if (error || !user) {
        return NextResponse.json({
          success: false,
          error: "No account found with this email. Please check your spelling or create an account.",
        });
      }

      const now = Date.now();

      // Check lockout
      if (user.locked_until) {
        const lockTime = new Date(user.locked_until).getTime();
        if (now < lockTime) {
          const minutesLeft = Math.ceil((lockTime - now) / (60 * 1000));
          return NextResponse.json({
            success: false,
            isLocked: true,
            lockoutRemainingMinutes: minutesLeft,
            error: `Account is locked due to 3 failed attempts. Please try again in ${minutesLeft} minute(s) or reset your password using Forgot Password.`,
          });
        } else {
          await supabase
            .from("profiles")
            .update({ locked_until: null, failed_attempts: 0 })
            .eq("id", user.id);
          user.failed_attempts = 0;
          user.locked_until = null;
        }
      }

      // Verify password
      const currentFailed = Number(user.failed_attempts || 0);
      let passwordMatches = false;

      if (user.password_hash) {
        passwordMatches = await verifyPassword(passwordInput, user.password_hash);
      } else {
        const newHash = await hashPassword(passwordInput);
        await supabase
          .from("profiles")
          .update({ password_hash: newHash })
          .eq("id", user.id);
        passwordMatches = true;
      }

      if (!passwordMatches) {
        const newFailed = currentFailed + 1;
        if (newFailed >= 3) {
          const lockedUntilDate = new Date(now + 60 * 60 * 1000).toISOString();
          await supabase
            .from("profiles")
            .update({ failed_attempts: newFailed, locked_until: lockedUntilDate })
            .eq("id", user.id);

          return NextResponse.json({
            success: false,
            isLocked: true,
            lockoutRemainingMinutes: 60,
            error:
              "Incorrect password. Maximum 3 failed attempts reached! Your account has been locked for 1 hour. You can use 'Forgot Password' to reset it immediately.",
          });
        } else {
          await supabase
            .from("profiles")
            .update({ failed_attempts: newFailed })
            .eq("id", user.id);
          const remaining = 3 - newFailed;
          return NextResponse.json({
            success: false,
            attemptsRemaining: remaining,
            error: `Incorrect password. Attempt ${newFailed} of 3. You have ${remaining} attempt(s) remaining before a 1-hour account lockout.`,
          });
        }
      }

      // Password matched - reset failed attempts
      if (currentFailed > 0 || user.locked_until) {
        await supabase
          .from("profiles")
          .update({ failed_attempts: 0, locked_until: null })
          .eq("id", user.id);
      }

      const m = user.user_measurements?.[0];
      const role = (user.role === "ADMIN" ? "ADMIN" : "CUSTOMER") as "ADMIN" | "CUSTOMER";

      const token = signSessionToken({
        id: user.id,
        email: user.email,
        role,
      });

      const res = NextResponse.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.full_name,
          phone: user.phone,
          role,
          avatarUrl: user.avatar_url || undefined,
          measurements: m
            ? {
                bust: m.bust,
                waist: m.waist,
                hip: m.hip,
                shirtLength: m.shirt_length,
              }
            : undefined,
        },
      });

      res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
      return res;
    }

    // -------------------------------------------------------------------------
    // 2. SIGNUP
    // -------------------------------------------------------------------------
    if (action === "signup") {
      const cleanEmail = String(body.email || "").trim().toLowerCase();
      const name = String(body.name || "").trim();
      const passwordPlain = String(body.password || "");
      const phone = body.phone ? String(body.phone).trim() : null;

      if (!cleanEmail || !name || !passwordPlain) {
        return NextResponse.json(
          { success: false, error: "Name, email, and password are required." },
          { status: 400 }
        );
      }

      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", cleanEmail)
        .single();

      if (existing) {
        return NextResponse.json({
          success: false,
          error: "An account with this email address already exists. Please sign in instead.",
        });
      }

      const hashedPassword = await hashPassword(passwordPlain);
      const { data: newUser, error } = await supabase
        .from("profiles")
        .insert({
          email: cleanEmail,
          full_name: name,
          phone,
          password_hash: hashedPassword,
          role: "CUSTOMER",
          failed_attempts: 0,
        })
        .select()
        .single();

      if (error || !newUser) {
        return NextResponse.json({
          success: false,
          error: error?.message || "Failed to create account.",
        });
      }

      const token = signSessionToken({
        id: newUser.id,
        email: newUser.email,
        role: "CUSTOMER",
      });

      const res = NextResponse.json({
        success: true,
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.full_name,
          phone: newUser.phone,
          role: "CUSTOMER",
        },
      });
      res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
      return res;
    }

    // -------------------------------------------------------------------------
    // 3. LOGOUT
    // -------------------------------------------------------------------------
    if (action === "logout") {
      const res = NextResponse.json({ success: true });
      res.cookies.set(SESSION_COOKIE_NAME, "", { ...getSessionCookieOptions(), maxAge: 0 });
      return res;
    }

    // -------------------------------------------------------------------------
    // 4. REQUEST PASSWORD RESET OTP
    // -------------------------------------------------------------------------
    if (action === "request-otp") {
      const cleanEmail = String(body.email || "").trim().toLowerCase();
      const otpCode = generateOTP();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      const { data: user } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", cleanEmail)
        .single();

      if (!user) {
        return NextResponse.json({
          success: false,
          error: "No account found with this email address.",
        });
      }

      await supabase
        .from("profiles")
        .update({ reset_otp: otpCode, reset_otp_expires_at: expiresAt })
        .eq("id", user.id);

      try {
        await supabase.from("password_resets").insert({
          email: cleanEmail,
          otp_code: otpCode,
          expires_at: expiresAt,
        });
      } catch {}

      return NextResponse.json({ success: true, otp: otpCode });
    }

    // -------------------------------------------------------------------------
    // 5. VERIFY OTP & RESET PASSWORD
    // -------------------------------------------------------------------------
    if (action === "reset-password") {
      const cleanEmail = String(body.email || "").trim().toLowerCase();
      const cleanOtp = String(body.otp || "").trim();
      const newPasswordPlain = String(body.newPassword || "");

      if (newPasswordPlain.length < 6) {
        return NextResponse.json({
          success: false,
          error: "New password must be at least 6 characters long.",
        });
      }

      const { data: user, error } = await supabase
        .from("profiles")
        .select("id, reset_otp, reset_otp_expires_at")
        .eq("email", cleanEmail)
        .single();

      if (error || !user) {
        return NextResponse.json({
          success: false,
          error: "Account not found.",
        });
      }

      if (!user.reset_otp || user.reset_otp !== cleanOtp) {
        return NextResponse.json({
          success: false,
          error: "Invalid OTP code. Please check the 6-digit code and try again.",
        });
      }

      if (user.reset_otp_expires_at && new Date(user.reset_otp_expires_at).getTime() < Date.now()) {
        return NextResponse.json({
          success: false,
          error: "OTP code has expired. Please request a new reset code.",
        });
      }

      const newHash = await hashPassword(newPasswordPlain);
      await supabase
        .from("profiles")
        .update({
          password_hash: newHash,
          failed_attempts: 0,
          locked_until: null,
          reset_otp: null,
          reset_otp_expires_at: null,
        })
        .eq("id", user.id);

      return NextResponse.json({ success: true });
    }

    // -------------------------------------------------------------------------
    // 6. UPDATE PROFILE (Requires matching session or ADMIN)
    // -------------------------------------------------------------------------
    if (action === "update-profile") {
      const session = await getServerSession();
      const cleanEmail = String(body.email || "").trim().toLowerCase();

      if (!session || (session.email !== cleanEmail && session.role !== "ADMIN")) {
        return NextResponse.json(
          { success: false, error: "Unauthorized. Please sign in again." },
          { status: 401 }
        );
      }

      const updates = body.updates || {};
      const dbPayload: Record<string, any> = {};
      if (updates.fullName !== undefined) dbPayload.full_name = String(updates.fullName).trim();
      if (updates.phone !== undefined) dbPayload.phone = String(updates.phone).trim();
      if (updates.avatarUrl !== undefined) dbPayload.avatar_url = updates.avatarUrl;

      const { data, error } = await supabase
        .from("profiles")
        .update(dbPayload)
        .eq("email", cleanEmail)
        .select("id, email, full_name, phone, role, avatar_url")
        .single();

      if (error) {
        return NextResponse.json({ success: false, error: error.message });
      }

      return NextResponse.json({ success: true, profile: data });
    }

    // -------------------------------------------------------------------------
    // 7. CHANGE PASSWORD (Requires matching session or ADMIN)
    // -------------------------------------------------------------------------
    if (action === "change-password") {
      const session = await getServerSession();
      const cleanEmail = String(body.email || "").trim().toLowerCase();
      const currentPasswordPlain = String(body.currentPassword || "");
      const newPasswordPlain = String(body.newPassword || "");
      const isAdminOverride = Boolean(body.isAdminOverride);

      if (!session) {
        return NextResponse.json(
          { success: false, error: "Unauthorized. Please sign in again." },
          { status: 401 }
        );
      }

      if (isAdminOverride && session.role !== "ADMIN") {
        return NextResponse.json(
          { success: false, error: "Admin privileges required." },
          { status: 403 }
        );
      }

      if (session.email !== cleanEmail && session.role !== "ADMIN") {
        return NextResponse.json(
          { success: false, error: "Forbidden." },
          { status: 403 }
        );
      }

      if (!newPasswordPlain || newPasswordPlain.length < 6) {
        return NextResponse.json({
          success: false,
          error: "New password must be at least 6 characters long.",
        });
      }

      const { data: user, error } = await supabase
        .from("profiles")
        .select("id, password_hash")
        .eq("email", cleanEmail)
        .single();

      if (error || !user) {
        return NextResponse.json({ success: false, error: "User account not found." });
      }

      if (!isAdminOverride && user.password_hash && currentPasswordPlain) {
        const isMatch = await verifyPassword(currentPasswordPlain, user.password_hash);
        if (!isMatch) {
          return NextResponse.json({
            success: false,
            error: "Current password is incorrect. Please try again.",
          });
        }
      }

      const newHash = await hashPassword(newPasswordPlain);
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          password_hash: newHash,
          failed_attempts: 0,
          locked_until: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (updateError) {
        return NextResponse.json({ success: false, error: updateError.message });
      }

      return NextResponse.json({ success: true });
    }

    // -------------------------------------------------------------------------
    // 8. SYNC MEASUREMENTS
    // -------------------------------------------------------------------------
    if (action === "sync-measurements") {
      const session = await getServerSession();
      const m = body.measurements || {};
      if (!session || (session.id !== m.userId && session.role !== "ADMIN")) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }

      const { data, error } = await supabase.from("user_measurements").insert({
        user_id: m.userId,
        bust: m.bust || null,
        waist: m.waist || null,
        hip: m.hip || null,
        shirt_length: m.shirtLength || null,
        notes: m.notes || null,
      });

      if (error) {
        return NextResponse.json({ success: false, error: error.message });
      }
      return NextResponse.json({ success: true, data });
    }

    // -------------------------------------------------------------------------
    // 9. SYNC PROFILE (Guest/Checkout profile upsert)
    // -------------------------------------------------------------------------
    if (action === "sync-profile") {
      const p = body.profile || {};
      const cleanEmail = String(p.email || "").trim().toLowerCase();
      if (!cleanEmail) {
        return NextResponse.json({ success: false, error: "Email required" }, { status: 400 });
      }

      const { data, error } = await supabase
        .from("profiles")
        .upsert(
          {
            email: cleanEmail,
            full_name: String(p.fullName || "Guest").trim(),
            phone: p.phone || null,
          },
          { onConflict: "email" }
        )
        .select("id, email")
        .single();

      if (error) {
        return NextResponse.json({ success: false, error: error.message });
      }
      return NextResponse.json({ success: true, data });
    }

    return NextResponse.json({ success: false, error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    console.error("Auth API error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
