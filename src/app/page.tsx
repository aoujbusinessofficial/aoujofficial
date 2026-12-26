import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Hero } from "@/components/home/Hero";
import { CategorySection } from "@/components/home/CategorySection";
import { ProductSection } from "@/components/home/ProductSection";
import { Benefits } from "@/components/home/Benefits";
import { InstagramSection } from "@/components/home/InstagramSection";
import { Newsletter } from "@/components/home/Newsletter";
import { Footer } from "@/components/layout/Footer";
import { fetchCustomerProducts } from "@/services/catalogService";
import { Sparkles, ArrowRight } from "lucide-react";

export const revalidate = 0;

export default async function Home() {
  const products = await fetchCustomerProducts();
  const newArrivals = products.filter((p) => p.badge === "NEW");

  const displayNew = newArrivals.length > 0 ? newArrivals : products.slice(0, 8);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F0E8] text-[#17212D]">
      {/* Main Navigation */}
      <Header />

      <main className="flex-1 w-full">
        {/* 1. Hero Section */}
        <Hero />

        {/* 2. Shop By Category (Women, Girls, Family) */}
        <CategorySection />

        {/* 3. New Arrivals (Only from database) */}
        {displayNew.length > 0 ? (
          <ProductSection
            id="new-arrivals"
            title="NEW ARRIVALS"
            subtitle="Fresh styles for women, little girls, and matching families."
            actionText="VIEW ALL"
            actionHref="/products"
            viewAllHref="/products"
            products={displayNew}
          />
        ) : (
          <section className="py-16 px-4 sm:px-8 border-y border-[#D7D0C3]/40 bg-[#F4F0E8]/50 text-center">
            <div className="max-w-xl mx-auto space-y-4">
              <span className="text-[10px] uppercase font-sans tracking-[0.25em] text-[#B89B68] font-semibold flex items-center justify-center gap-1.5">
                <Sparkles size={13} /> ATELIER ARCHIVE PREVIEW
              </span>
              <h3
                className="text-2xl sm:text-3xl font-serif text-[#17212D]"
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              >
                Couture Capsules in Curation
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#344354]/80 leading-relaxed">
                Our artisans are tailoring bespoke heirlooms and seasonal pret. New pieces published in the Atelier Portal will appear here live.
              </p>
              <div className="pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-sans font-medium text-[#17212D] border-b border-[#17212D] pb-1 hover:text-[#B89B68] hover:border-[#B89B68] transition-colors"
                >
                  <span>Explore Catalog</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* 4. Service Benefits */}
        <Benefits />

        {/* 5. Instagram / Social Section */}
        <InstagramSection />

        {/* 6. Newsletter / Community Section */}
        <Newsletter />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
