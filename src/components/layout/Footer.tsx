"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { FabricGuaranteeBadge } from "@/components/ui/FabricGuaranteeBadge";
import {
  InstagramIcon,
  FacebookIcon,
  YoutubeIcon,
  TikTokIcon,
} from "@/components/ui/SocialIcons";

export const Footer: React.FC = () => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    shop: false,
    help: false,
    about: false,
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const footerLinks = {
    shop: [
      { name: "Women", href: "/products?category=women" },
      { name: "Girls", href: "/products?category=girls" },
      { name: "Family", href: "/products?category=family" },
      { name: "All Products", href: "/products" },
      { name: "Collections", href: "/products" },
    ],
    help: [
      { name: "Contact & Assistance", href: "/contact" },
      { name: "Track Order", href: "/track-order" },
      { name: "Returns & Exchange Policy", href: "/contact#return-policy" },
      { name: "Shipping & Delivery Policy", href: "/contact" },
      { name: "FAQs", href: "/products#faqs" },
    ],
    about: [
      { name: "Our Story", href: "/about" },
      { name: "The Atelier & Craft", href: "/about#craft" },
      { name: "Our Philosophy", href: "/about#philosophy" },
    ],
  };

  return (
    <footer className="bg-[#F4F0E8] border-t border-[#D7D0C3] text-[#17212D] pt-14 pb-8 sm:pt-16 sm:pb-12">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Atelier 100% Original Fabric & Handcrafted Artisan Guarantee Strip */}
        <div className="mb-12 pb-8 border-b border-[#D7D0C3]/60">
          <FabricGuaranteeBadge />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b border-[#D7D0C3]/60">
          {/* Brand Info */}
          <div className="md:col-span-4 flex flex-col items-start space-y-4">
            <Logo size="md" />
            <p className="text-xs sm:text-[13px] font-sans text-[#344354]/80 max-w-sm leading-relaxed mt-2">
              Poetic silhouettes and modern heirloom craftsmanship. Celebrating
              the enduring spirit of Eastern elegance for modern women and children.
            </p>
          </div>

          {/* SHOP Column */}
          <div className="md:col-span-2 border-b md:border-b-0 border-[#D7D0C3]/40 pb-4 md:pb-0">
            <button
              type="button"
              onClick={() => toggleSection("shop")}
              className="w-full flex items-center justify-between md:cursor-default text-xs font-sans font-medium uppercase tracking-[0.2em] text-[#17212D] mb-3 md:mb-4 cursor-pointer"
            >
              <span>SHOP</span>
              <ChevronDown
                size={14}
                className={`md:hidden text-[#B89B68] transition-transform ${
                  openSections.shop ? "rotate-180" : ""
                }`}
              />
            </button>
            <ul
              className={`space-y-2.5 text-xs font-sans text-[#344354]/80 ${
                openSections.shop ? "block" : "hidden md:block"
              }`}
            >
              {footerLinks.shop.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="hover:text-[#B89B68] transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* HELP Column */}
          <div className="md:col-span-2 border-b md:border-b-0 border-[#D7D0C3]/40 pb-4 md:pb-0">
            <button
              type="button"
              onClick={() => toggleSection("help")}
              className="w-full flex items-center justify-between md:cursor-default text-xs font-sans font-medium uppercase tracking-[0.2em] text-[#17212D] mb-3 md:mb-4 cursor-pointer"
            >
              <span>HELP</span>
              <ChevronDown
                size={14}
                className={`md:hidden text-[#B89B68] transition-transform ${
                  openSections.help ? "rotate-180" : ""
                }`}
              />
            </button>
            <ul
              className={`space-y-2.5 text-xs font-sans text-[#344354]/80 ${
                openSections.help ? "block" : "hidden md:block"
              }`}
            >
              {footerLinks.help.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="hover:text-[#B89B68] transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ABOUT Column */}
          <div className="md:col-span-2 border-b md:border-b-0 border-[#D7D0C3]/40 pb-4 md:pb-0">
            <button
              type="button"
              onClick={() => toggleSection("about")}
              className="w-full flex items-center justify-between md:cursor-default text-xs font-sans font-medium uppercase tracking-[0.2em] text-[#17212D] mb-3 md:mb-4 cursor-pointer"
            >
              <span>ABOUT</span>
              <ChevronDown
                size={14}
                className={`md:hidden text-[#B89B68] transition-transform ${
                  openSections.about ? "rotate-180" : ""
                }`}
              />
            </button>
            <ul
              className={`space-y-2.5 text-xs font-sans text-[#344354]/80 ${
                openSections.about ? "block" : "hidden md:block"
              }`}
            >
              {footerLinks.about.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="hover:text-[#B89B68] transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* FOLLOW US Column */}
          <div className="md:col-span-2">
            <h4 className="text-xs font-sans font-medium uppercase tracking-[0.2em] text-[#17212D] mb-3 md:mb-4">
              FOLLOW US
            </h4>
            <div className="flex items-center gap-3 text-[#17212D]">
              <a
                href="https://www.instagram.com/aoujofficial/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow AOUJ on Instagram"
                className="w-8 h-8 rounded-full border border-[#D7D0C3] flex items-center justify-center hover:border-[#B89B68] hover:text-[#B89B68] transition-colors"
              >
                <InstagramIcon size={14} />
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61595821802707"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow AOUJ on Facebook"
                className="w-8 h-8 rounded-full border border-[#D7D0C3] flex items-center justify-center hover:border-[#B89B68] hover:text-[#B89B68] transition-colors"
              >
                <FacebookIcon size={14} />
              </a>
              <a
                href="https://www.tiktok.com/@aoujofficial"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow AOUJ on TikTok"
                className="w-8 h-8 rounded-full border border-[#D7D0C3] flex items-center justify-center hover:border-[#B89B68] hover:text-[#B89B68] transition-colors"
              >
                <TikTokIcon size={13} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal / Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-sans text-[#344354]/70">
          <p>© 2026 Aouj. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy-policy"
              className="hover:text-[#B89B68] transition-colors"
            >
              Privacy Policy
            </Link>
            <span className="text-[#D7D0C3]">•</span>
            <Link
              href="/terms-and-conditions"
              className="hover:text-[#B89B68] transition-colors"
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
