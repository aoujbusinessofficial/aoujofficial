"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";

interface HeroSlide {
  id: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText: string;
  secondaryCtaHref: string;
  image: string;
  imageAlt: string;
}

const slides: HeroSlide[] = [
  {
    id: "slide-1",
    eyebrow: "THE NEW COLLECTION",
    titleLine1: "RISE IN YOUR",
    titleLine2: "OWN WAY",
    subtitle: "Elegance for every chapter of your life.",
    primaryCtaText: "SHOP WOMEN",
    primaryCtaHref: "/products?category=women",
    secondaryCtaText: "SHOP GIRLS",
    secondaryCtaHref: "/products?category=girls",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=85&w=1800&auto=format&fit=crop",
    imageAlt: "AOUJ Rise in Your Own Way - Editorial fashion model in embroidered lawn",
  },
  {
    id: "slide-2",
    eyebrow: "SUMMER LUXURY '26",
    titleLine1: "POETIC",
    titleLine2: "MINIMALISM",
    subtitle: "Artisanal hand-embroidered raw silks and breathable linens.",
    primaryCtaText: "EXPLORE EDIT",
    primaryCtaHref: "/products",
    secondaryCtaText: "SHOP FAMILY",
    secondaryCtaHref: "/products?category=family",
    image:
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=85&w=1800&auto=format&fit=crop",
    imageAlt: "AOUJ Summer Luxury campaign",
  },
  {
    id: "slide-3",
    eyebrow: "AOUJ JUNIOR & FAMILY",
    titleLine1: "LITTLE HEIRS OF",
    titleLine2: "GRACE",
    subtitle: "Soft festive coordinates tailored for young dreamers and matching families.",
    primaryCtaText: "SHOP GIRLS",
    primaryCtaHref: "/products?category=girls",
    secondaryCtaText: "SHOP FAMILY",
    secondaryCtaHref: "/products?category=family",
    image:
      "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?q=85&w=1800&auto=format&fit=crop",
    imageAlt: "AOUJ Junior festive pret collection",
  },
];

interface HeroProps {
  initialSections?: Record<string, string>;
}

export const Hero: React.FC<HeroProps> = ({ initialSections }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [customImages, setCustomImages] = useState<Record<string, string>>(
    initialSections || {}
  );

  const rawSlide = slides[currentSlideIndex];
  const activeSlide = {
    ...rawSlide,
    image: customImages[`hero-${rawSlide.id}`] || rawSlide.image,
  };

  useEffect(() => {
    fetch("/api/sections", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        const sections = data?.sections || {};
        setCustomImages(sections);
        // Preload all hero slide images for instant transitions
        slides.forEach((s) => {
          const url = sections[`hero-${s.id}`] || s.image;
          if (url && typeof window !== "undefined") {
            const preload = new window.Image();
            preload.src = url;
          }
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full bg-[#EFE9DF] overflow-hidden min-h-[440px] sm:min-h-[520px] lg:h-[65vh] max-h-[700px] flex items-center">
      {/* Background Image Carousel scrolling right to left */}
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={activeSlide.id}
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "-100%", opacity: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 w-full h-full"
        >
          <Image
            src={activeSlide.image}
            alt={activeSlide.imageAlt}
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-[center_28%] lg:object-[68%_25%]"
          />

          {/* Editorial Gradient Overlay for legibility: warm ivory to transparent */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F4F0E8]/95 via-[#F4F0E8]/75 to-transparent sm:via-[#F4F0E8]/50 sm:to-transparent lg:w-[65%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#F4F0E8]/60 via-transparent to-transparent sm:hidden" />
        </motion.div>
      </AnimatePresence>

      {/* Hero Content */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-16 sm:py-20 lg:py-24">
        <div className="max-w-xl lg:max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id + "-content"}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4 sm:space-y-6"
            >
              {/* Eyebrow */}
              <p className="text-[11px] sm:text-xs font-sans font-medium uppercase tracking-[0.25em] text-[#B89B68]">
                {activeSlide.eyebrow}
              </p>

              {/* Editorial Large Serif Heading */}
              <h1
                className="text-4xl sm:text-5xl md:text-6xl lg:text-[72px] text-[#17212D] font-normal leading-[1.05] tracking-tight uppercase"
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              >
                {activeSlide.titleLine1}
                <br />
                <span className="italic font-light">{activeSlide.titleLine2}</span>
              </h1>

              {/* Supporting Copy */}
              <p className="text-sm sm:text-base md:text-lg font-sans font-normal text-[#344354] max-w-md leading-relaxed">
                {activeSlide.subtitle}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Fixed CTAs */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-5 sm:pt-7">
            <Button
              variant="primary"
              size="md"
              href="/products?category=girls"
              withArrow
            >
              SHOP GIRLS
            </Button>
            <Button
              variant="outline"
              size="md"
              href="/products?category=family"
              withArrow
            >
              SHOP FAMILY
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
