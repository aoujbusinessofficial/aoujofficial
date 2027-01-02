"use client";

import React, { useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react";

interface NotifyMeBoxProps {
  productId: string;
  productName: string;
  size?: string;
}

export function NotifyMeBox({ productId, productName, size }: NotifyMeBoxProps) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/stock-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          productName,
          size,
          email: email.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to subscribe.");
      }
      setSubmitted(true);
      setEmail("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save alert.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-3.5 bg-[#F4F0E8] border border-[#B89B68] text-[#17212D] text-xs font-sans flex items-center gap-2.5">
        <CheckCircle2 size={16} className="text-[#47765B] shrink-0" />
        <span>
          Thank you! We&rsquo;ll email you as soon as <strong>{productName}</strong>
          {size ? ` (${size})` : ""} is back in stock.
        </span>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 bg-[#F4F0E8] border border-[#D7D0C3] space-y-2.5"
    >
      <div className="flex items-center gap-2 text-[#17212D]">
        <Bell size={14} className="text-[#B89B68] shrink-0" />
        <p className="text-[11px] font-sans font-semibold uppercase tracking-wider">
          Notify Me When Available
        </p>
      </div>
      <p className="text-[11.5px] font-sans text-[#344354]">
        Enter your email to receive an instant alert when this piece{size ? ` (${size})` : ""} is restocked.
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="flex-1 bg-white border border-[#D7D0C3] px-3 py-2 text-xs text-[#17212D] focus:outline-none focus:border-[#B89B68] font-sans"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-[#17212D] text-[#F4F0E8] hover:bg-[#B89B68] text-[11px] font-sans font-medium uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isSubmitting ? "Saving..." : "Notify Me"}
        </button>
      </div>
      {error && <p className="text-[11px] text-[#B64040] font-sans">{error}</p>}
    </form>
  );
}
