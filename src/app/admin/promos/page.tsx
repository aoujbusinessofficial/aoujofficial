"use client";

import React, { useState, useEffect } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  fetchAllPromos,
  createPromoCode,
  togglePromoStatus,
  deletePromoCode,
} from "@/services/adminService";
import {
  Tag,
  Plus,
  Percent,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface PromoCodeItem {
  id: string;
  code: string;
  discount_percent: number;
  min_order_amount: number;
  is_active: boolean;
}

export default function AdminPromosPage() {
  const [promos, setPromos] = useState<PromoCodeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // New Promo form state
  const [newCode, setNewCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState<number>(10);
  const [minOrder, setMinOrder] = useState<number>(5000);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const loadPromos = async () => {
    setIsLoading(true);
    if (!isSupabaseConfigured) {
      try {
        const local = JSON.parse(localStorage.getItem("aouj_local_promos") || "[]");
        if (local.length === 0) {
          const defaults = [
            {
              id: "local-1",
              code: "AOUJ10",
              discount_percent: 10,
              min_order_amount: 5000,
              is_active: true,
            },
            {
              id: "local-2",
              code: "AOUJ25",
              discount_percent: 25,
              min_order_amount: 0,
              is_active: true,
            },
          ];
          localStorage.setItem("aouj_local_promos", JSON.stringify(defaults));
          setPromos(defaults);
        } else {
          setPromos(local);
        }
      } catch {
        setPromos([]);
      }
      setIsLoading(false);
      return;
    }

    const data = await fetchAllPromos();
    if (data && data.length > 0) {
      setPromos(data);
      try {
        localStorage.setItem("aouj_local_promos", JSON.stringify(data));
      } catch {}
    } else {
      setPromos([]);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadPromos();
  }, []);

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    setIsSaving(true);
    const cleanedCode = newCode.trim().toUpperCase();

    // 1. Save via secure Admin API if configured
    if (isSupabaseConfigured) {
      const res = await createPromoCode({
        code: cleanedCode,
        discount_percent: discountPercent,
        min_order_amount: minOrder,
      });

      if (!res.success) {
        setFeedback(`Error: ${res.error}`);
        setIsSaving(false);
        return;
      }
    }

    // 2. Also sync to localStorage
    try {
      const local = JSON.parse(localStorage.getItem("aouj_local_promos") || "[]");
      const filtered = local.filter((p: any) => p.code?.toUpperCase() !== cleanedCode);
      filtered.unshift({
        id: "promo-" + Date.now(),
        code: cleanedCode,
        discount_percent: Number(discountPercent),
        min_order_amount: Number(minOrder),
        is_active: true,
      });
      localStorage.setItem("aouj_local_promos", JSON.stringify(filtered));
    } catch {}

    setFeedback(`Promo code ${cleanedCode} (${discountPercent}% OFF) created successfully!`);
    setNewCode("");
    await loadPromos();
    setIsSaving(false);
    setTimeout(() => setFeedback(""), 3000);
  };

  const handleTogglePromo = async (promo: PromoCodeItem) => {
    const updatedStatus = !promo.is_active;
    setPromos((prev) =>
      prev.map((p) => (p.id === promo.id ? { ...p, is_active: updatedStatus } : p))
    );

    // Sync localStorage
    try {
      const local = JSON.parse(localStorage.getItem("aouj_local_promos") || "[]");
      const updated = local.map((p: any) =>
        p.id === promo.id || p.code?.toUpperCase() === promo.code?.toUpperCase()
          ? { ...p, is_active: updatedStatus }
          : p
      );
      localStorage.setItem("aouj_local_promos", JSON.stringify(updated));
    } catch {}

    if (isSupabaseConfigured) {
      await togglePromoStatus(promo.id, updatedStatus);
    }
  };

  const handleDeletePromo = async (promoId: string) => {
    setPromos((prev) => prev.filter((p) => p.id !== promoId));

    // Sync localStorage
    try {
      const local = JSON.parse(localStorage.getItem("aouj_local_promos") || "[]");
      const updated = local.filter((p: any) => p.id !== promoId);
      localStorage.setItem("aouj_local_promos", JSON.stringify(updated));
    } catch {}

    if (isSupabaseConfigured) {
      await deletePromoCode(promoId);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[#D7D0C3] pb-5">
        <p className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#B89B68] font-semibold mb-1">
          MARKETING &amp; PROMOTIONAL PRIVILEGES
        </p>
        <h1
          className="text-3xl sm:text-4xl text-[#17212D] font-normal uppercase tracking-wide"
          style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
        >
          Promo Codes &amp; Feature Toggles
        </h1>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form: Create Promo */}
        <div className="lg:col-span-5 bg-[#F4F0E8] border border-[#D7D0C3] p-6 space-y-4">
          <div>
            <h3
              className="text-2xl text-[#17212D] font-normal uppercase"
              style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
            >
              Generate New Privilege Code
            </h3>
            <p className="text-xs font-sans text-[#344354]/70 mt-1">
              Create discount coupons that clients can apply in their shopping bag.
            </p>
          </div>

          <form onSubmit={handleCreatePromo} className="space-y-4 text-xs font-sans">
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider text-[#17212D] font-medium">
                Promo Code *
              </label>
              <input
                type="text"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="e.g. EID2026, FESTIVE15"
                required
                className="w-full bg-[#F4F0E8] border border-[#D7D0C3] p-2.5 font-mono uppercase focus:outline-none focus:border-[#B89B68]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] uppercase tracking-wider text-[#17212D] font-medium">
                  Discount (%) *
                </label>
                <input
                  type="number"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value))}
                  min={1}
                  max={90}
                  required
                  className="w-full bg-[#F4F0E8] border border-[#D7D0C3] p-2.5 focus:outline-none focus:border-[#B89B68]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] uppercase tracking-wider text-[#17212D] font-medium">
                  Min. Order (PKR)
                </label>
                <input
                  type="number"
                  value={minOrder}
                  onChange={(e) => setMinOrder(Number(e.target.value))}
                  className="w-full bg-[#F4F0E8] border border-[#D7D0C3] p-2.5 focus:outline-none focus:border-[#B89B68]"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button
                variant="primary"
                size="md"
                type="submit"
                disabled={isSaving}
                className="w-full"
              >
                {isSaving ? "SAVING..." : "CREATE PROMO CODE"}
              </Button>
            </div>
          </form>
        </div>

        {/* Right List: Active Promo Codes */}
        <div className="lg:col-span-7 bg-[#F4F0E8] border border-[#D7D0C3] p-6 space-y-4">
          <h3
            className="text-2xl text-[#17212D] font-normal uppercase"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            Active &amp; Expired Promo Codes
          </h3>

          {isLoading ? (
            <div className="py-12 text-center text-xs font-sans text-[#344354]/60">
              Loading promo codes...
            </div>
          ) : promos.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Tag size={28} className="mx-auto text-[#B89B68]" />
              <p className="text-sm font-sans font-medium text-[#17212D]">No Promo Codes</p>
            </div>
          ) : (
            <div className="divide-y divide-[#D7D0C3]/50">
              {promos.map((p) => (
                <div
                  key={p.id}
                  className="py-3.5 flex items-center justify-between text-xs font-sans"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#F4F0E8] border border-[#D7D0C3] flex items-center justify-center text-[#B89B68]">
                      <Tag size={16} />
                    </div>
                    <div>
                      <p className="font-mono font-bold text-sm text-[#17212D]">{p.code}</p>
                      <p className="text-[11px] text-[#344354]/70">
                        {p.discount_percent}% Discount on orders above PKR {p.min_order_amount}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleTogglePromo(p)}
                      className={`px-2.5 py-1 text-[10px] uppercase font-semibold border cursor-pointer ${
                        p.is_active
                          ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                          : "bg-gray-100 text-gray-600 border-gray-300"
                      }`}
                    >
                      {p.is_active ? "ACTIVE" : "INACTIVE"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeletePromo(p.id)}
                      className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 cursor-pointer"
                      title="Delete Promo"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
