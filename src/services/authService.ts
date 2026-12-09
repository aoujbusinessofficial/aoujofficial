import { isSupabaseConfigured } from "@/lib/supabase/client";
import { hashPassword, verifyPassword, generateOTP } from "@/lib/auth/crypto";

export interface ProfileData {
  id?: string;
  email: string;
  fullName: string;
  phone?: string;
  role?: "CUSTOMER" | "ADMIN";
  avatarUrl?: string;
  password?: string;
}

export interface MeasurementData {
  userId: string;
  bust?: string;
  waist?: string;
  hip?: string;
  shirtLength?: string;
  notes?: string;
}

export interface AuthResult {
  success: boolean;
  user?: {
    id: string;
    email: string;
    name: string;
    phone?: string;
    role: "CUSTOMER" | "ADMIN";
    avatarUrl?: string;
    measurements?: {
      bust?: string;
      waist?: string;
      hip?: string;
      shirtLength?: string;
    };
  };
  error?: string;
  isLocked?: boolean;
  lockoutRemainingMinutes?: number;
  attemptsRemaining?: number;
}

// -----------------------------------------------------------------------------
// 1. AUTHENTICATE USER (Via Secure Server API)
// -----------------------------------------------------------------------------
export const authenticateUser = async (
  email: string,
  passwordInput: string
): Promise<AuthResult> => {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          email: cleanEmail,
          password: passwordInput,
        }),
      });
      const data = await res.json();
      return data as AuthResult;
    } catch (err: any) {
      console.error("Server authentication error:", err);
      return { success: false, error: "Unable to reach authentication server." };
    }
  }

  // Local Storage Fallback for offline development
  try {
    const localUsers = JSON.parse(localStorage.getItem("aouj_local_profiles") || "{}");
    const localUser = localUsers[cleanEmail];

    if (!localUser) {
      return { success: false, error: "No account found with this email." };
    }

    const now = Date.now();
    if (localUser.lockedUntil && now < localUser.lockedUntil) {
      const minutesLeft = Math.ceil((localUser.lockedUntil - now) / (60 * 1000));
      return {
        success: false,
        isLocked: true,
        lockoutRemainingMinutes: minutesLeft,
        error: `Account is locked due to 3 failed attempts. Please try again in ${minutesLeft} minute(s).`,
      };
    }

    const valid = await verifyPassword(passwordInput, localUser.passwordHash);
    if (!valid) {
      const attempts = (localUser.failedAttempts || 0) + 1;
      localUser.failedAttempts = attempts;
      if (attempts >= 3) {
        localUser.lockedUntil = now + 60 * 60 * 1000;
        localStorage.setItem("aouj_local_profiles", JSON.stringify(localUsers));
        return {
          success: false,
          isLocked: true,
          lockoutRemainingMinutes: 60,
          error: "Maximum 3 attempts reached. Account locked for 1 hour.",
        };
      }
      localStorage.setItem("aouj_local_profiles", JSON.stringify(localUsers));
      return {
        success: false,
        attemptsRemaining: 3 - attempts,
        error: `Incorrect password. ${3 - attempts} attempt(s) remaining.`,
      };
    }

    localUser.failedAttempts = 0;
    localUser.lockedUntil = null;
    localStorage.setItem("aouj_local_profiles", JSON.stringify(localUsers));

    return {
      success: true,
      user: {
        id: localUser.id || "local-user",
        email: localUser.email,
        name: localUser.fullName,
        phone: localUser.phone,
        role: localUser.role || "CUSTOMER",
        avatarUrl: localUser.avatarUrl,
      },
    };
  } catch {
    return { success: false, error: "Authentication system error" };
  }
};

// -----------------------------------------------------------------------------
// 2. REGISTER USER (Via Secure Server API)
// -----------------------------------------------------------------------------
export const registerUser = async (
  name: string,
  email: string,
  passwordPlain: string,
  phone?: string
): Promise<AuthResult> => {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "signup",
          name,
          email: cleanEmail,
          password: passwordPlain,
          phone,
        }),
      });
      const data = await res.json();
      return data as AuthResult;
    } catch (e: any) {
      console.error("Server registration error:", e);
      return { success: false, error: "Registration service unavailable." };
    }
  }

  // Local Storage fallback
  const hashedPassword = await hashPassword(passwordPlain);
  try {
    const localUsers = JSON.parse(localStorage.getItem("aouj_local_profiles") || "{}");
    localUsers[cleanEmail] = {
      id: "usr-" + Date.now(),
      email: cleanEmail,
      fullName: name.trim(),
      phone: phone?.trim(),
      passwordHash: hashedPassword,
      role: "CUSTOMER",
      failedAttempts: 0,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem("aouj_local_profiles", JSON.stringify(localUsers));

    return {
      success: true,
      user: {
        id: localUsers[cleanEmail].id,
        email: cleanEmail,
        name: name.trim(),
        phone,
        role: "CUSTOMER",
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

// -----------------------------------------------------------------------------
// 3. FORGOT PASSWORD & EMAIL OTP WORKFLOW
// -----------------------------------------------------------------------------
export const requestPasswordResetOTP = async (
  email: string
): Promise<{ success: boolean; otp?: string; error?: string }> => {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request-otp", email: cleanEmail }),
      });
      const data = await res.json();

      if (data.success && data.otp) {
        try {
          await fetch("/api/send-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: cleanEmail,
              type: "OTP",
              data: { otp: data.otp },
            }),
          });
        } catch (mailErr) {
          console.warn("Email service trigger notice:", mailErr);
        }
      }

      return data;
    } catch (e: any) {
      console.error("OTP request error:", e);
      return { success: false, error: "Unable to generate OTP." };
    }
  }

  // Local Storage fallback
  const otpCode = generateOTP();
  try {
    const localOTPs = JSON.parse(localStorage.getItem("aouj_local_otps") || "{}");
    localOTPs[cleanEmail] = {
      otp: otpCode,
      expiresAt: Date.now() + 15 * 60 * 1000,
    };
    localStorage.setItem("aouj_local_otps", JSON.stringify(localOTPs));

    try {
      await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: cleanEmail,
          type: "OTP",
          data: { otp: otpCode },
        }),
      });
    } catch {}

    return { success: true, otp: otpCode };
  } catch {
    return { success: false, error: "Unable to generate OTP." };
  }
};

export const verifyOTPAndResetPassword = async (
  email: string,
  otpEntered: string,
  newPasswordPlain: string
): Promise<{ success: boolean; error?: string }> => {
  const cleanEmail = email.trim().toLowerCase();
  const cleanOtp = otpEntered.trim();

  if (newPasswordPlain.length < 6) {
    return { success: false, error: "New password must be at least 6 characters long." };
  }

  if (isSupabaseConfigured) {
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset-password",
          email: cleanEmail,
          otp: cleanOtp,
          newPassword: newPasswordPlain,
        }),
      });
      return await res.json();
    } catch {
      return { success: false, error: "Password reset service unavailable." };
    }
  }

  // Local Storage fallback
  const newHash = await hashPassword(newPasswordPlain);
  try {
    const localOTPs = JSON.parse(localStorage.getItem("aouj_local_otps") || "{}");
    const entry = localOTPs[cleanEmail];
    if (!entry || entry.otp !== cleanOtp || Date.now() > entry.expiresAt) {
      return { success: false, error: "Invalid or expired OTP code." };
    }

    const localUsers = JSON.parse(localStorage.getItem("aouj_local_profiles") || "{}");
    if (localUsers[cleanEmail]) {
      localUsers[cleanEmail].passwordHash = newHash;
      localUsers[cleanEmail].failedAttempts = 0;
      localUsers[cleanEmail].lockedUntil = null;
      localStorage.setItem("aouj_local_profiles", JSON.stringify(localUsers));
    }
    return { success: true };
  } catch {
    return { success: false, error: "Failed to reset password." };
  }
};

// -----------------------------------------------------------------------------
// 4. PROFILE PICTURE / AVATAR & PROFILE UPDATES
// -----------------------------------------------------------------------------
export const updateProfileAvatar = async (
  email: string,
  avatarDataUrl: string
): Promise<{ success: boolean; error?: string }> => {
  return updateUserProfile(email, { avatarUrl: avatarDataUrl });
};

export const updateUserProfile = async (
  email: string,
  updates: { fullName?: string; phone?: string; avatarUrl?: string }
): Promise<{ success: boolean; error?: string; profile?: any }> => {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-profile",
          email: cleanEmail,
          updates,
        }),
      });
      return await res.json();
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  try {
    const localUsers = JSON.parse(localStorage.getItem("aouj_local_profiles") || "{}");
    if (localUsers[cleanEmail]) {
      if (updates.fullName !== undefined) localUsers[cleanEmail].fullName = updates.fullName.trim();
      if (updates.phone !== undefined) localUsers[cleanEmail].phone = updates.phone.trim();
      if (updates.avatarUrl !== undefined) localUsers[cleanEmail].avatarUrl = updates.avatarUrl;
      localStorage.setItem("aouj_local_profiles", JSON.stringify(localUsers));
    }
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update profile" };
  }
};

// -----------------------------------------------------------------------------
// 4c. CHANGE PASSWORD
// -----------------------------------------------------------------------------
export const changeUserPassword = async (
  email: string,
  currentPasswordPlain: string,
  newPasswordPlain: string,
  isAdminOverride: boolean = false
): Promise<{ success: boolean; error?: string }> => {
  const cleanEmail = email.trim().toLowerCase();

  if (!newPasswordPlain || newPasswordPlain.length < 6) {
    return { success: false, error: "New password must be at least 6 characters long." };
  }

  if (isSupabaseConfigured) {
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "change-password",
          email: cleanEmail,
          currentPassword: currentPasswordPlain,
          newPassword: newPasswordPlain,
          isAdminOverride,
        }),
      });
      return await res.json();
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  try {
    const localUsers = JSON.parse(localStorage.getItem("aouj_local_profiles") || "{}");
    const u = localUsers[cleanEmail];
    if (u) {
      if (!isAdminOverride && u.passwordHash && currentPasswordPlain) {
        const isMatch = await verifyPassword(currentPasswordPlain, u.passwordHash);
        if (!isMatch) {
          return { success: false, error: "Current password is incorrect." };
        }
      }
      u.passwordHash = await hashPassword(newPasswordPlain);
      u.password = newPasswordPlain;
      u.failedAttempts = 0;
      u.lockedUntil = null;
      localStorage.setItem("aouj_local_profiles", JSON.stringify(localUsers));
      return { success: true };
    }
    return { success: false, error: "User not found" };
  } catch {
    return { success: false, error: "Password update failed" };
  }
};

// -----------------------------------------------------------------------------
// 5. MEASUREMENTS SYNC
// -----------------------------------------------------------------------------
export const syncMeasurementsToSupabase = async (measurements: MeasurementData) => {
  if (!isSupabaseConfigured) return null;
  try {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sync-measurements", measurements }),
    });
    const data = await res.json();
    return data.data || null;
  } catch {
    return null;
  }
};

export const syncProfileToSupabase = async (
  profile: ProfileData
): Promise<{ id: string; email: string } | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sync-profile", profile }),
    });
    const data = await res.json();
    return data.data || null;
  } catch {
    return null;
  }
};
