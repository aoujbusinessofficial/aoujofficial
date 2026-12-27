import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F0E8] text-[#17212D]">
      <AnnouncementBar />
      <Header />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-8 py-12 sm:py-16">
        <div className="text-center mb-10 space-y-2">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#B89B68] font-sans font-semibold">
            AOUJ Atelier Legal
          </p>
          <h1
            className="text-3xl sm:text-4xl text-[#17212D] font-normal"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            Privacy Policy
          </h1>
          <p className="text-xs font-sans text-[#344354]/80">
            Last Updated: December 2026
          </p>
        </div>

        <div className="bg-[#F4F0E8] border border-[#D7D0C3] p-6 sm:p-10 space-y-6 text-xs sm:text-sm font-sans text-[#344354] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              1. Information We Collect
            </h2>
            <p>
              When you visit AOUJ, create an account, or place an order, we collect personal information necessary to process and deliver your luxury garments. This includes your name, email address, phone number, shipping/billing address, and order preferences.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#D7D0C3]/60 pt-4">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              2. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>To process, craft, and deliver your orders accurately.</li>
              <li>To send order confirmations, tracking updates, and customer care responses.</li>
              <li>To coordinate returns, exchanges, or custom tailoring inquiries via WhatsApp or email.</li>
              <li>To improve our storefront experience and collections.</li>
            </ul>
          </section>

          <section className="space-y-2 border-t border-[#D7D0C3]/60 pt-4">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              3. Data Protection &amp; Security
            </h2>
            <p>
              We implement strict security measures to safeguard your personal data. Your information is never sold, rented, or traded to third parties. Access is limited strictly to authorized AOUJ personnel and trusted courier partners required to fulfill your delivery.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#D7D0C3]/60 pt-4">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              4. Cookies &amp; Session Storage
            </h2>
            <p>
              AOUJ uses essential cookies and local storage to keep your shopping bag, wishlist, and account session intact while you browse.
            </p>
          </section>

          <section className="space-y-1 border-t border-[#D7D0C3]/60 pt-4">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              5. Contact Us
            </h2>
            <p>For any privacy-related questions, please contact our Customer Care team:</p>
            <p><strong>Email:</strong> aoujbusinessofficial@gmail.com</p>
            <p><strong>WhatsApp:</strong> +92 322 6224786 (Customer Care Team)</p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
