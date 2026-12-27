import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";

export default function TermsAndConditionsPage() {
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
            Terms &amp; Conditions
          </h1>
          <p className="text-xs font-sans text-[#344354]/80">
            Last Updated: December 2026
          </p>
        </div>

        <div className="bg-[#F4F0E8] border border-[#D7D0C3] p-6 sm:p-10 space-y-6 text-xs sm:text-sm font-sans text-[#344354] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing and placing an order on AOUJ, you agree to be bound by these Terms &amp; Conditions, our Privacy Policy, and our Refunds, Returns &amp; Exchanges Policy.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#D7D0C3]/60 pt-4">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              2. Products, Craftsmanship &amp; Pricing
            </h2>
            <p>
              Each AOUJ garment is crafted with care. While we strive for complete accuracy in photography and descriptions, slight variations in color or hand-embellishment may occur due to screen settings and artisanal crafting. All prices are listed in PKR and are subject to change without prior notice.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#D7D0C3]/60 pt-4">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              3. Orders &amp; Custom Tailoring
            </h2>
            <p>
              Orders are confirmed once verified by our atelier team. Custom-stitched or bespoke orders are crafted to your individual specifications and are non-refundable and non-exchangeable, except in cases of a verified production error on our end.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#D7D0C3]/60 pt-4">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              4. Shipping &amp; Delivery
            </h2>
            <p>
              Delivery timelines depend on your location and whether the article is ready-to-wear or made-to-order. Urgent delivery charges are non-refundable.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#D7D0C3]/60 pt-4">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              5. Intellectual Property
            </h2>
            <p>
              All designs, photography, logos, and content on this website are the exclusive property of AOUJ and may not be reproduced or used without written permission.
            </p>
          </section>

          <section className="space-y-1 border-t border-[#D7D0C3]/60 pt-4">
            <h2 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
              6. Contact Information
            </h2>
            <p>For questions regarding these Terms &amp; Conditions, please reach out to us:</p>
            <p><strong>Email:</strong> aoujbusinessofficial@gmail.com</p>
            <p><strong>WhatsApp:</strong> +92 322 6224786 (Customer Care Team)</p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
