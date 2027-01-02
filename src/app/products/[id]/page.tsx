"use client";

import React, { useState, useEffect, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { Header } from "@/components/layout/Header";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductReviews } from "@/components/product/ProductReviews";
import { WishlistButton } from "@/components/product/WishlistButton";
import { NotifyMeBox } from "@/components/product/NotifyMeBox";
import { RecentlyViewed, recordProductView } from "@/components/product/RecentlyViewed";
import { FabricGuaranteeBadge } from "@/components/ui/FabricGuaranteeBadge";
import { ReturnExchangeModal } from "@/components/ui/ReturnExchangeModal";
import { fetchProductByIdOrSlug, fetchCustomerProducts } from "@/services/catalogService";
import { getProductSchema } from "@/lib/seo/structuredData";
import {
  allProducts,
  Product,
  standardWomenSizes,
  standardGirlsSizes,
} from "@/data/products";
import {
  ChevronRight,
  ChevronLeft,
  Ruler,
  Truck,
  RotateCcw,
  ShieldCheck,
  Check,
  ShoppingBag,
  Sparkles,
  Users,
  Heart,
  Star,
  ZoomIn,
  ZoomOut,
  Maximize2,
  X,
} from "lucide-react";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  // Interactive Zoom & Lightbox State
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isHoverZooming, setIsHoverZooming] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);

  // Sizing selections
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedWomanSize, setSelectedWomanSize] = useState<string>("Medium (M)");
  const [selectedGirlSize, setSelectedGirlSize] = useState<string>("3-4 Years");
  const [includeGirlPiece, setIncludeGirlPiece] = useState<boolean>(true);
  const [selectedSingleSize, setSelectedSingleSize] = useState<string>("Medium (M)");
  const [quantity, setQuantity] = useState(1);
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [sizeModalTab, setSizeModalTab] = useState<"girls" | "women">("girls");
  const [addedToBag, setAddedToBag] = useState(false);

  // Custom size form state
  const [customAge, setCustomAge] = useState("");
  const [customChest, setCustomChest] = useState("");
  const [customLength, setCustomLength] = useState("");
  const [customWaist, setCustomWaist] = useState("");
  const [customNotes, setCustomNotes] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function loadProductData() {
      setIsLoading(true);
      // Fetch strictly from live database collection (no demo mock fallback)
      const p = await fetchProductByIdOrSlug(resolvedParams.id);

      if (isMounted) {
        setProduct(p);
        if (p) {
          // Record product view for Recently Viewed carousel
          recordProductView(p);

          setSelectedColor(p.colors[0]?.name || "Ivory");
          
          const defaultSingleSize =
            p.category === "girls"
              ? standardGirlsSizes.find((s) => (p.sizeInventory?.[s] ?? 1) > 0) || "3-4 Years"
              : standardWomenSizes.find((s) => (p.sizeInventory?.[s] ?? 1) > 0) || "Medium (M)";
          setSelectedSingleSize(defaultSingleSize);

          const defaultWomanSize =
            standardWomenSizes.find((s) => (p.sizeInventory?.[s] ?? 1) > 0) || "Medium (M)";
          setSelectedWomanSize(defaultWomanSize);

          const defaultGirlSize =
            standardGirlsSizes.find((s) => (p.sizeInventory?.[s] ?? 1) > 0) || "3-4 Years";
          setSelectedGirlSize(defaultGirlSize);

          // Fetch related pieces ("Complete the Look" / "You May Also Like")
          const allItems = await fetchCustomerProducts();
          const related = allItems
            .filter((item) => item.id !== p!.id)
            .sort((a, b) => (a.category === p!.category ? -1 : 1))
            .slice(0, 4);
          setRelatedProducts(related);
        }
        setIsLoading(false);
      }
    }

    loadProductData();
    return () => {
      isMounted = false;
    };
  }, [resolvedParams.id]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setMousePos({ x, y });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F4F0E8] text-[#17212D]">
        <AnnouncementBar />
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <div className="w-10 h-10 border-2 border-[#B89B68] border-t-transparent rounded-full animate-spin" />
          <p className="font-serif text-lg text-[#17212D]">Loading Atelier Creation...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F4F0E8] text-[#17212D]">
        <AnnouncementBar />
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto space-y-4 my-12">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#B89B68] font-semibold">
            ATELIER ARCHIVE
          </p>
          <h2
            className="text-3xl text-[#17212D]"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            Product Not Found
          </h2>
          <p className="text-xs sm:text-sm font-sans text-[#1E293B] leading-relaxed">
            The requested design may have been archived or is no longer in the active catalog.
          </p>
          <Link
            href="/products"
            className="inline-block px-6 py-3 bg-[#17212D] text-[#F4F0E8] text-xs uppercase tracking-widest font-sans font-medium hover:bg-[#B89B68] transition-colors"
          >
            View Available Collections
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isCustomSelected =
    product.category === "family"
      ? selectedWomanSize.toLowerCase().includes("custom") ||
        (includeGirlPiece && selectedGirlSize.toLowerCase().includes("custom"))
      : selectedSingleSize.toLowerCase().includes("custom");

  const selectedSizeDescription =
    product.category === "family"
      ? includeGirlPiece
        ? `Woman: ${selectedWomanSize} + Girl: ${selectedGirlSize}`
        : `Woman Only: ${selectedWomanSize}`
      : selectedSingleSize;

  const basePrice =
    product.category === "family" && !includeGirlPiece
      ? Math.round(product.price * 0.65)
      : product.price;

  const hasDiscount = Boolean(product.saleDiscountPercent && product.saleDiscountPercent > 0);
  const currentPrice = hasDiscount
    ? Math.round(basePrice * (1 - (product.saleDiscountPercent || 0) / 100))
    : basePrice;

  // Size inventory stock checker
  const isSizeOutOfStock = (sz: string) => {
    if (!product?.sizeInventory) return false;
    const count = product.sizeInventory[sz];
    return typeof count === "number" && count <= 0;
  };

  const isTotalOutOfStock = typeof product.stock === "number" && product.stock <= 0;
  const isSelectedSizeOutOfStock =
    product.category === "family"
      ? isSizeOutOfStock(selectedWomanSize) || (includeGirlPiece && isSizeOutOfStock(selectedGirlSize))
      : isSizeOutOfStock(selectedSingleSize);

  const isSoldOut = isTotalOutOfStock || isSelectedSizeOutOfStock;

  const handleAddToBag = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      price: currentPrice,
      image: product.images[0],
      color: selectedColor,
      colorHex: product.colors.find((c) => c.name === selectedColor)?.hex,
      category: product.category,
      sizeDescription: selectedSizeDescription,
      womanSize:
        product.category === "family"
          ? selectedWomanSize
          : product.category === "women"
          ? selectedSingleSize
          : undefined,
      girlSize:
        product.category === "family"
          ? includeGirlPiece
            ? selectedGirlSize
            : undefined
          : product.category === "girls"
          ? selectedSingleSize
          : undefined,
      includeGirlPiece: product.category === "family" ? includeGirlPiece : undefined,
      isCustomSize: isCustomSelected,
      customMeasurements: isCustomSelected
        ? {
            ageOrHeight: customAge,
            chest: customChest,
            shirtLength: customLength,
            waistOrTrouser: customWaist,
            notes: customNotes,
          }
        : undefined,
      quantity: quantity,
    });
    setAddedToBag(true);
    setTimeout(() => setAddedToBag(false), 5000);
  };

  const handleOrderOnWhatsApp = () => {
    const productUrl = typeof window !== "undefined" ? window.location.href : "";
    const lines = [
      "Hello AOUJ Customer Care Team! I would like to order this product:",
      "",
      `*Product:* ${product.name}`,
      `*Product ID:* ${product.id}`,
      `*Category:* ${product.category.toUpperCase()}`,
      `*Price:* Rs. ${currentPrice.toLocaleString()}`,
      `*Color:* ${selectedColor}`,
      `*Size:* ${selectedSizeDescription}`,
      isCustomSelected
        ? `*Custom Measurements:* Age/Height: ${customAge || "-"}, Chest: ${customChest || "-"}, Shirt Length: ${customLength || "-"}, Waist/Trouser: ${customWaist || "-"}${customNotes ? `, Notes: ${customNotes}` : ""}`
        : null,
      `*Quantity:* ${quantity}`,
      `*Total:* Rs. ${(currentPrice * quantity).toLocaleString()}`,
      productUrl ? `*Product Link:* ${productUrl}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const encoded = encodeURIComponent(lines);
    window.open(`https://wa.me/923226224786?text=${encoded}`, "_blank");
  };

  const handleBuyNow = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      price: currentPrice,
      image: product.images[0],
      color: selectedColor,
      colorHex: product.colors.find((c) => c.name === selectedColor)?.hex,
      category: product.category,
      sizeDescription: selectedSizeDescription,
      womanSize:
        product.category === "family"
          ? selectedWomanSize
          : product.category === "women"
          ? selectedSingleSize
          : undefined,
      girlSize:
        product.category === "family"
          ? includeGirlPiece
            ? selectedGirlSize
            : undefined
          : product.category === "girls"
          ? selectedSingleSize
          : undefined,
      includeGirlPiece: product.category === "family" ? includeGirlPiece : undefined,
      isCustomSize: isCustomSelected,
      customMeasurements: isCustomSelected
        ? {
            ageOrHeight: customAge,
            chest: customChest,
            shirtLength: customLength,
            waistOrTrouser: customWaist,
            notes: customNotes,
          }
        : undefined,
      quantity: quantity,
    });
    router.push("/cart");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F0E8] text-[#17212D]">
      {/* Product JSON-LD Structured Data for Google Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getProductSchema(product)),
        }}
      />

      <AnnouncementBar />
      <Header />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-sans text-[#1E293B] mb-8 overflow-x-auto whitespace-nowrap"
        >
          <Link href="/" className="hover:text-[#B89B68] transition-colors">
            Home
          </Link>
          <ChevronRight size={12} />
          <Link href="/products" className="hover:text-[#B89B68] transition-colors">
            Collections
          </Link>
          <ChevronRight size={12} />
          <Link
            href={`/products?category=${product.category}`}
            className="hover:text-[#B89B68] transition-colors uppercase font-medium text-[#B89B68]"
          >
            {product.category}
          </Link>
          <ChevronRight size={12} />
          <span className="text-[#17212D] font-medium truncate max-w-[200px]">
            {product.name}
          </span>
        </nav>

        {/* Product Grid: Left Image Gallery, Right Product Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
          {/* LEFT: Image Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            {/* Thumbnails */}
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto shrink-0">
              {product.images.map((img, idx) => (
                <button
                  key={img + idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-16 h-20 sm:w-20 sm:h-26 overflow-hidden bg-[#F4F0E8] transition-all cursor-pointer ${
                    activeImageIndex === idx
                      ? "ring-2 ring-[#B89B68] opacity-100"
                      : "opacity-70 hover:opacity-100 border border-[#D7D0C3]"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    fill
                    className="object-cover object-top"
                    sizes="80px"
                  />
                </button>
              ))}
            </div>

            {/* Main Featured Image with Interactive Zoom */}
            <div
              onMouseEnter={() => setIsHoverZooming(true)}
              onMouseLeave={() => setIsHoverZooming(false)}
              onMouseMove={handleMouseMove}
              onClick={() => setIsLightboxOpen(true)}
              className="relative aspect-[3/4] sm:aspect-[4/5] flex-1 w-full overflow-hidden bg-[#F4F0E8] cursor-zoom-in group select-none border border-[#D7D0C3]/60"
            >
              <Image
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className={`object-cover object-top transition-transform duration-150 ease-out ${
                  isHoverZooming ? "scale-225" : "scale-100 group-hover:scale-102"
                }`}
                style={
                  isHoverZooming
                    ? { transformOrigin: `${mousePos.x}% ${mousePos.y}%` }
                    : undefined
                }
                unoptimized
              />

              {isTotalOutOfStock ? (
                <span className="absolute top-4 left-4 z-10 px-2.5 py-1 text-[10px] uppercase font-sans tracking-[0.2em] bg-[#8B1E1E] text-[#F4F0E8] font-bold shadow-sm">
                  SOLD OUT
                </span>
              ) : hasDiscount ? (
                <span className="absolute top-4 left-4 z-10 px-2.5 py-1 text-[10px] uppercase font-sans tracking-[0.2em] bg-[#B89B68] text-[#F4F0E8] font-bold shadow-sm">
                  {product.saleDiscountPercent}% OFF
                </span>
              ) : product.badge ? (
                <span className="absolute top-4 left-4 z-10 px-2.5 py-1 text-[10px] uppercase font-sans tracking-[0.2em] bg-[#17212D] text-[#F4F0E8] font-medium shadow-sm">
                  {product.badge}
                </span>
              ) : null}

              {/* Top-Right Expand Icon Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLightboxOpen(true);
                }}
                className="absolute top-4 right-4 z-10 p-2 bg-[#F4F0E8]/90 hover:bg-[#17212D] hover:text-[#F4F0E8] text-[#17212D] rounded-none border border-[#D7D0C3] backdrop-blur-sm transition-colors cursor-pointer shadow-sm"
                title="Click to Zoom Fullscreen"
              >
                <Maximize2 size={15} />
              </button>

              {/* Bottom Interactive Hover & Zoom Pill */}
              <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between pointer-events-none">
                <span className="bg-[#17212D]/80 backdrop-blur-md text-[#F4F0E8] text-[10px] font-sans px-2.5 py-1 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                  <ZoomIn size={12} className="text-[#D7D0C3]" />
                  <span>Hover to zoom • Click to expand ({activeImageIndex + 1}/{product.images.length})</span>
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Product Purchasing Column */}
          <div className="lg:col-span-5 flex flex-col justify-start space-y-6">
            <div>
              <p className="text-[11px] font-sans font-medium uppercase tracking-[0.24em] text-[#B89B68] mb-1.5">
                {product.category === "family"
                  ? "FAMILY & MATCHING EDIT"
                  : `${product.category} COLLECTION`}
              </p>
              <h1
                className="text-2xl sm:text-3xl md:text-4xl text-[#17212D] font-normal leading-tight"
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              >
                {product.name}
              </h1>

              {/* Star Rating Badge linking to Reviews */}
              <div className="flex items-center gap-2 mt-2">
                <a
                  href="#reviews"
                  className="flex items-center gap-1.5 text-xs font-sans text-[#B89B68] hover:text-[#17212D] transition-colors cursor-pointer group"
                >
                  <div className="flex text-[#B89B68]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={13} className="fill-[#B89B68]" />
                    ))}
                  </div>
                  <span className="font-semibold text-[#17212D]">4.9</span>
                  <span className="text-[#1E293B] underline underline-offset-2 group-hover:text-[#B89B68]">
                    (Client Reflections)
                  </span>
                </a>
              </div>

              {/* Price */}
              <div className="flex flex-wrap items-center gap-3 mt-3">
                <span className="text-xl sm:text-2xl font-sans font-bold text-[#17212D]">
                  Rs. {currentPrice.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                </span>
                {hasDiscount ? (
                  <>
                    <span className="text-sm font-sans text-[#1E293B] line-through">
                      Rs. {basePrice.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    </span>
                    <span className="text-xs font-sans font-bold px-2 py-0.5 bg-red-100 text-red-800 border border-red-300">
                      {product.saleDiscountPercent}% OFF
                    </span>
                  </>
                ) : product.originalPrice ? (
                  <span className="text-sm font-sans text-[#1E293B] line-through">
                    Rs. {product.originalPrice.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  </span>
                ) : null}
                <span className="text-[11px] font-sans px-2 py-0.5 bg-[#F4F0E8] text-[#B89B68] font-medium border border-[#D7D0C3]">
                  Inclusive of all taxes
                </span>
              </div>
            </div>

            {/* ========================================================= */}
            {/* SIZING SECTION: GIRLS, WOMEN, OR DUAL FAMILY SIZING */}
            {/* ========================================================= */}

            {product.category === "family" ? (
              /* DUAL SIZE SELECTOR FOR FAMILY (WOMAN + GIRL) */
              <div className="space-y-5 pt-3 border-t border-[#D7D0C3]/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-sans uppercase tracking-[0.18em] text-[#17212D] font-semibold flex items-center gap-1.5">
                    <Users size={15} className="text-[#B89B68]" />
                    Family Sizing (Select Both Sizes)
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setSizeModalTab("women");
                      setShowSizeModal(true);
                    }}
                    className="text-[11px] font-sans text-[#B89B68] hover:text-[#17212D] flex items-center gap-1 underline cursor-pointer"
                  >
                    <Ruler size={13} />
                    <span>Size Guide</span>
                  </button>
                </div>

                {/* 1. WOMAN'S SIZE SELECTOR */}
                <div className="bg-[#F4F0E8] p-3.5 border border-[#D7D0C3] space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-sans font-medium text-[#17212D] uppercase tracking-wider">
                      1. Woman&apos;s Size: <span className="text-[#B89B68]">{selectedWomanSize}</span>
                    </label>
                    <span className="text-[10px] text-[#1E293B] font-sans">Small to Extra Large</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {standardWomenSizes.map((sz) => {
                      const isSelected = selectedWomanSize === sz;
                      const isCustom = sz.toLowerCase().includes("custom");
                      const isOos = isSizeOutOfStock(sz);

                      return (
                        <button
                          key={sz}
                          type="button"
                          disabled={isOos}
                          onClick={() => !isOos && setSelectedWomanSize(sz)}
                          className={`py-2 px-2.5 text-xs font-sans text-center transition-all border ${
                            isOos
                              ? "bg-[#F4F0E8]/50 text-[#1E293B] border-dashed border-[#D7D0C3] cursor-not-allowed opacity-60"
                              : isSelected
                              ? "bg-[#17212D] text-[#F4F0E8] border-[#17212D] font-medium cursor-pointer"
                              : isCustom
                              ? "bg-[#F4F0E8] text-[#B89B68] border-[#B89B68]/60 hover:border-[#17212D] cursor-pointer"
                              : "bg-[#F4F0E8] text-[#17212D] border-[#D7D0C3] hover:border-[#B89B68] cursor-pointer"
                          }`}
                        >
                          <span className={isOos ? "line-through" : ""}>{sz}</span>
                          {isOos && (
                            <span className="block text-[8px] uppercase tracking-wider text-red-600 font-bold no-underline mt-0.5">
                              Out of Stock
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. GIRL'S / DAUGHTER'S SIZE SELECTOR (OPTIONAL / INCLUDED) */}
                <div className="bg-[#F4F0E8] p-3.5 border border-[#D7D0C3] space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-sans font-medium text-[#17212D] uppercase tracking-wider flex items-center gap-1.5">
                      <span>2. Girl&apos;s / Daughter&apos;s Size:</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIncludeGirlPiece(true)}
                        className={`text-[11px] px-2 py-0.5 border font-sans cursor-pointer ${
                          includeGirlPiece
                            ? "bg-[#B89B68] text-[#F4F0E8] border-[#B89B68]"
                            : "bg-[#F4F0E8] text-[#344354] border-[#D7D0C3]"
                        }`}
                      >
                        Include Girl
                      </button>
                      <button
                        type="button"
                        onClick={() => setIncludeGirlPiece(false)}
                        className={`text-[11px] px-2 py-0.5 border font-sans cursor-pointer ${
                          !includeGirlPiece
                            ? "bg-[#17212D] text-[#F4F0E8] border-[#17212D]"
                            : "bg-[#F4F0E8] text-[#344354] border-[#D7D0C3]"
                        }`}
                      >
                        Woman Only
                      </button>
                    </div>
                  </div>

                  {includeGirlPiece ? (
                    <>
                      <p className="text-[11px] font-sans text-[#1E293B]">
                        Available from <strong>New Born (0-3 Months)</strong> up to <strong>Extra Large (Teen)</strong>:
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                        {standardGirlsSizes.map((sz) => {
                          const isSelected = selectedGirlSize === sz;
                          const isCustom = sz.toLowerCase().includes("custom");
                          const isOos = isSizeOutOfStock(sz);

                          return (
                            <button
                              key={sz}
                              type="button"
                              disabled={isOos}
                              onClick={() => !isOos && setSelectedGirlSize(sz)}
                              className={`py-2 px-2 text-xs font-sans text-center transition-all border ${
                                isOos
                                  ? "bg-[#F4F0E8]/50 text-[#1E293B] border-dashed border-[#D7D0C3] cursor-not-allowed opacity-60"
                                  : isSelected
                                  ? "bg-[#17212D] text-[#F4F0E8] border-[#17212D] font-medium cursor-pointer"
                                  : isCustom
                                  ? "bg-[#F4F0E8] text-[#B89B68] border-[#B89B68]/60 hover:border-[#17212D] cursor-pointer"
                                  : "bg-[#F4F0E8] text-[#17212D] border-[#D7D0C3] hover:border-[#B89B68] cursor-pointer"
                              }`}
                            >
                              <span className={isOos ? "line-through" : ""}>{sz}</span>
                              {isOos && (
                                <span className="block text-[8px] uppercase tracking-wider text-red-600 font-bold no-underline mt-0.5">
                                  Out of Stock
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <p className="text-xs font-sans text-[#B89B68] italic">
                      Daughter piece omitted. You will receive only the Woman&apos;s tailored outfit.
                    </p>
                  )}
                </div>
              </div>
            ) : product.category === "girls" ? (
              /* GIRLS SIZING (NEW BORN TO EXTRA LARGE) */
              <div className="space-y-3 pt-2 border-t border-[#D7D0C3]/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-sans uppercase tracking-[0.18em] text-[#17212D] font-semibold flex items-center gap-1.5">
                    Select Girl&apos;s Size (New Born to Extra Large):
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setSizeModalTab("girls");
                      setShowSizeModal(true);
                    }}
                    className="text-[11px] font-sans text-[#B89B68] hover:text-[#17212D] flex items-center gap-1 underline cursor-pointer"
                  >
                    <Ruler size={13} />
                    <span>Age &amp; Size Guide</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                  {standardGirlsSizes.map((sz) => {
                    const isSelected = selectedSingleSize === sz;
                    const isCustom = sz.toLowerCase().includes("custom");
                    const isOos = isSizeOutOfStock(sz);

                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={isOos}
                        onClick={() => !isOos && setSelectedSingleSize(sz)}
                        className={`py-2 px-2 text-xs font-sans text-center transition-all duration-200 border ${
                          isOos
                            ? "bg-[#F4F0E8]/50 text-[#1E293B] border-dashed border-[#D7D0C3] cursor-not-allowed opacity-60"
                            : isSelected
                            ? "bg-[#17212D] text-[#F4F0E8] border-[#17212D] font-medium shadow-sm cursor-pointer"
                            : isCustom
                            ? "bg-[#F4F0E8] text-[#B89B68] border-[#B89B68]/60 hover:border-[#17212D] cursor-pointer"
                            : "bg-[#F4F0E8] text-[#17212D] border-[#D7D0C3] hover:border-[#B89B68] cursor-pointer"
                        }`}
                      >
                        <span className={isOos ? "line-through" : ""}>{sz}</span>
                        {isOos && (
                          <span className="block text-[8px] uppercase tracking-wider text-red-600 font-bold no-underline mt-0.5">
                            Out of Stock
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* WOMEN'S SIZING (SMALL TO EXTRA LARGE) */
              <div className="space-y-3 pt-2 border-t border-[#D7D0C3]/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-sans uppercase tracking-[0.18em] text-[#17212D] font-semibold flex items-center gap-1.5">
                    Select Woman&apos;s Size (Small to Extra Large):
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setSizeModalTab("women");
                      setShowSizeModal(true);
                    }}
                    className="text-[11px] font-sans text-[#B89B68] hover:text-[#17212D] flex items-center gap-1 underline cursor-pointer"
                  >
                    <Ruler size={13} />
                    <span>Size Guide</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {standardWomenSizes.map((sz) => {
                    const isSelected = selectedSingleSize === sz;
                    const isCustom = sz.toLowerCase().includes("custom");
                    const isOos = isSizeOutOfStock(sz);

                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={isOos}
                        onClick={() => !isOos && setSelectedSingleSize(sz)}
                        className={`py-2.5 px-3 text-xs font-sans text-center transition-all duration-200 border ${
                          isOos
                            ? "bg-[#F4F0E8]/50 text-[#1E293B] border-dashed border-[#D7D0C3] cursor-not-allowed opacity-60"
                            : isSelected
                            ? "bg-[#17212D] text-[#F4F0E8] border-[#17212D] font-medium shadow-sm cursor-pointer"
                            : isCustom
                            ? "bg-[#F4F0E8] text-[#B89B68] border-[#B89B68]/60 hover:border-[#17212D] cursor-pointer"
                            : "bg-[#F4F0E8] text-[#17212D] border-[#D7D0C3] hover:border-[#B89B68] cursor-pointer"
                        }`}
                      >
                        <span className={isOos ? "line-through" : ""}>{sz}</span>
                        {isOos && (
                          <span className="block text-[8px] uppercase tracking-wider text-red-600 font-bold no-underline mt-0.5">
                            Out of Stock
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CUSTOMIZED MEASUREMENT FIELDS (shown when Customized Size is selected) */}
            {isCustomSelected && (
              <div className="p-4 bg-[#F4F0E8] border border-[#B89B68]/40 space-y-3 animate-fadeIn">
                <div className="flex items-center gap-1.5 text-xs font-sans font-medium text-[#17212D]">
                  <span>Bespoke / Customized Sizing Details</span>
                </div>
                <p className="text-[11px] font-sans text-[#1E293B]">
                  Please provide body measurements or age details in inches. Our master atelier will hand-tailor your order with generous comfort margins.
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs font-sans">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#344354] mb-1">
                      Age or Height
                    </label>
                    <input
                      type="text"
                      value={customAge}
                      onChange={(e) => setCustomAge(e.target.value)}
                      placeholder="e.g. 3 Years or 5 ft 4 in"
                      className="w-full bg-[#F4F0E8] border border-[#D7D0C3] p-2 text-xs focus:outline-none focus:border-[#B89B68]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#344354] mb-1">
                      Chest (Inches)
                    </label>
                    <input
                      type="text"
                      value={customChest}
                      onChange={(e) => setCustomChest(e.target.value)}
                      placeholder="e.g. 24 in"
                      className="w-full bg-[#F4F0E8] border border-[#D7D0C3] p-2 text-xs focus:outline-none focus:border-[#B89B68]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#344354] mb-1">
                      Shirt Length (Inches)
                    </label>
                    <input
                      type="text"
                      value={customLength}
                      onChange={(e) => setCustomLength(e.target.value)}
                      placeholder="e.g. 26 in"
                      className="w-full bg-[#F4F0E8] border border-[#D7D0C3] p-2 text-xs focus:outline-none focus:border-[#B89B68]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#344354] mb-1">
                      Waist / Trouser Length
                    </label>
                    <input
                      type="text"
                      value={customWaist}
                      onChange={(e) => setCustomWaist(e.target.value)}
                      placeholder="e.g. 22 in"
                      className="w-full bg-[#F4F0E8] border border-[#D7D0C3] p-2 text-xs focus:outline-none focus:border-[#B89B68]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#344354] mb-1">
                    Special Tailoring Notes
                  </label>
                  <input
                    type="text"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="e.g. Keep 1.5 inch growth margin, loose straight fit"
                    className="w-full bg-[#F4F0E8] border border-[#D7D0C3] p-2 text-xs focus:outline-none focus:border-[#B89B68]"
                  />
                </div>
              </div>
            )}

            {/* Quantity Selector & Action Buttons */}
            <div className="space-y-3 pt-4 border-t border-[#D7D0C3]/50">
              <div className="flex items-center gap-3">
                <span className="text-xs font-sans uppercase tracking-[0.16em] text-[#17212D]">
                  Quantity:
                </span>
                <div className="flex items-center border border-[#D7D0C3] bg-[#F4F0E8]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 flex items-center justify-center text-sm hover:bg-[#F4F0E8] cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-xs font-sans font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-8 h-8 flex items-center justify-center text-sm hover:bg-[#F4F0E8] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Purchase Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
                <button
                  type="button"
                  disabled={isSoldOut}
                  onClick={handleAddToBag}
                  className={`sm:col-span-5 py-3.5 px-5 text-xs font-sans font-medium uppercase tracking-[0.2em] transition-all duration-200 flex items-center justify-center gap-2 ${
                    isSoldOut
                      ? "bg-[#D7D0C3]/50 text-[#1E293B] border border-[#D7D0C3] cursor-not-allowed"
                      : "bg-[#17212D] text-[#F4F0E8] hover:text-[#F4F0E8] hover:bg-[#344354] cursor-pointer"
                  }`}
                >
                  <ShoppingBag size={15} />
                  <span>
                    {isTotalOutOfStock
                      ? "SOLD OUT"
                      : isSelectedSizeOutOfStock
                      ? "SIZE OUT OF STOCK"
                      : "ADD TO BAG"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isSoldOut}
                  onClick={handleBuyNow}
                  className={`sm:col-span-5 py-3.5 px-5 text-xs font-sans font-medium uppercase tracking-[0.2em] transition-all duration-200 flex items-center justify-center gap-2 ${
                    isSoldOut
                      ? "bg-[#D7D0C3]/30 text-[#1E293B] border border-[#D7D0C3]/50 cursor-not-allowed"
                      : "bg-[#B89B68] text-[#F4F0E8] hover:text-[#F4F0E8] hover:bg-[#7D6444] cursor-pointer"
                  }`}
                >
                  <span>
                    {isTotalOutOfStock
                      ? "OUT OF STOCK"
                      : isSelectedSizeOutOfStock
                      ? "UNAVAILABLE"
                      : "BUY NOW"}
                  </span>
                </button>

                <div className="sm:col-span-2 flex items-center justify-center">
                  <WishlistButton
                    product={product}
                    size={17}
                    className="!w-full !h-full py-3.5 border border-[#D7D0C3] rounded-none hover:border-[#B89B68]"
                  />
                </div>
              </div>

              {/* Order via WhatsApp Button */}
              <button
                type="button"
                onClick={handleOrderOnWhatsApp}
                className="w-full py-3 px-5 bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-sans font-semibold uppercase tracking-[0.18em] transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer shadow-xs"
              >
                <svg
                  viewBox="0 0 32 32"
                  className="w-4 h-4 fill-white shrink-0"
                  aria-hidden="true"
                >
                  <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.347.613 4.64 1.773 6.667L2.667 29.333l6.827-1.787A13.28 13.28 0 0 0 16.004 29.333c7.36 0 13.333-5.973 13.333-13.333S23.364 2.667 16.004 2.667zm7.773 18.88c-.32.907-1.88 1.733-2.613 1.84-.693.107-1.573.147-2.547-.16-.587-.187-1.347-.44-2.32-.867-4.08-1.76-6.747-5.867-6.947-6.133-.2-.267-1.653-2.2-1.653-4.2s1.04-2.987 1.413-3.387c.373-.4.813-.507 1.08-.507h.773c.253 0 .587-.093.92.707.347.827 1.173 2.867 1.28 3.08.107.213.173.453.027.72-.133.267-.2.44-.4.68-.2.24-.427.533-.6.72-.2.2-.413.427-.173.84.24.4 1.067 1.76 2.293 2.853 1.573 1.4 2.893 1.84 3.307 2.04.413.2.653.173.893-.107.24-.28 1.027-1.2 1.307-1.613.28-.413.547-.347.92-.2.373.147 2.387 1.12 2.8 1.333.413.213.68.307.787.48.107.173.107 1-.213 1.907z" />
                </svg>
                <span>Order on WhatsApp</span>
              </button>

              {/* Size Out of Stock Warning */}
              {isSelectedSizeOutOfStock && !isTotalOutOfStock && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs font-sans flex items-center gap-2">
                  <span>Selected size is currently <strong>Out of Stock</strong>. Please select another available size or choose <em>Customized Size</em>.</span>
                </div>
              )}

              {/* Back-in-Stock Notify Me Automation */}
              {isSoldOut && (
                <NotifyMeBox
                  productId={product.id}
                  productName={product.name}
                  size={isSelectedSizeOutOfStock ? selectedSizeDescription : undefined}
                />
              )}

              {/* Added to Bag confirmation banner */}
              {addedToBag && (
                <div className="p-3 bg-[#EAE2D5] border border-[#B89B68] text-[#17212D] flex items-center justify-between text-xs font-sans animate-fadeIn">
                  <div className="flex items-center gap-2">
                    <Check size={16} className="text-[#B89B68]" />
                    <span>
                      Added <strong>{product.name}</strong> ({selectedSizeDescription}) to your bag!
                    </span>
                  </div>
                  <Link
                    href="/cart"
                    className="underline font-medium text-[#B89B68] hover:text-[#17212D]"
                  >
                    View Bag →
                  </Link>
                </div>
              )}
            </div>

            {/* Service & Delivery Notes */}
            <div className="border-t border-[#D7D0C3]/60 pt-4 space-y-3 text-xs font-sans text-[#1E293B]">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#17212D]">
                  <Truck size={16} className="text-[#B89B68] shrink-0" />
                  <span className="font-semibold uppercase tracking-wider text-[11px]">
                    Delivery &amp; Handcrafting Timeline (20-30 Working Days)
                  </span>
                </div>
                <p className="text-[11.5px] leading-relaxed text-[#344354] pl-6 font-light">
                  Each Piece is meticulously hand made to fit your need of excellence. These are designed to be timeless, not only for a specific event. That craftsmanship takes time and responsibility. We aim to fulfill all orders within <strong>20-30 working days</strong>.
                </p>
                <p className="text-[11px] leading-relaxed text-[#665a4a] pl-6 italic">
                  Our Artisans only work Monday to Friday. Orders placed on Friday begin processing the following Monday. During peak periods and nationwide uncertainties, timelines may be slightly longer.
                </p>
              </div>

              <div className="pt-2 border-t border-[#D7D0C3]/40 flex items-center gap-2.5">
                <ShieldCheck size={16} className="text-[#B89B68] shrink-0" />
                <span><strong>Cash on Delivery:</strong> Available across Pakistan (Fixed Rs. 350 shipping)</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <RotateCcw size={16} className="text-[#B89B68] shrink-0" />
                  <span><strong>Exchange &amp; Return:</strong> Within 72 hours of delivery</span>
                </div>
                <ReturnExchangeModal />
              </div>
            </div>

            {/* Atelier 100% Original Fabric Guarantee Badge */}
            <div className="pt-2">
              <FabricGuaranteeBadge variant="full" />
            </div>

            {/* Product Details & Fabric Specs */}
            <div className="border-t border-[#D7D0C3]/60 pt-5 space-y-4">
              <div>
                <h3 className="text-xs font-sans font-medium uppercase tracking-[0.18em] text-[#17212D] mb-2">
                  Fabric &amp; Craftsmanship
                </h3>
                {product.description && (
                  <p className="text-xs font-sans font-normal leading-relaxed text-[#344354]">
                    {product.description}
                  </p>
                )}
                {product.fabric && (
                  <p className="text-xs font-sans font-medium text-[#B89B68] mt-2">
                    Fabric Composition: {product.fabric}
                  </p>
                )}
              </div>

              {product.details && product.details.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-sans font-medium uppercase tracking-[0.16em] text-[#17212D] mb-1.5">
                    Package Details:
                  </h4>
                  <ul className="list-disc list-inside text-xs font-sans space-y-1 text-[#1E293B]">
                    {product.details.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CUSTOMER REVIEWS & STAR RATINGS */}
        <ProductReviews productId={product.id} productName={product.name} />

        {/* RELATED PRODUCTS ("Complete The Look" / "You May Also Like") */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#D7D0C3]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] font-sans text-[#B89B68] font-semibold">
                  COMPLETE THE LOOK • COMPLEMENTARY EDITS
                </p>
                <h2
                  className="text-2xl sm:text-3xl text-[#17212D] font-normal"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                >
                  You May Also Admire
                </h2>
              </div>
              <Link
                href="/products"
                className="text-xs uppercase tracking-widest text-[#17212D] hover:text-[#B89B68] font-sans underline"
              >
                View Full Catalog →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}

        {/* RECENTLY VIEWED PRODUCTS CAROUSEL */}
        <RecentlyViewed currentProductId={product.id} />
      </main>

      {/* SIZE & AGE GUIDE MODAL WITH TABS */}
      {showSizeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17212D]/60 backdrop-blur-sm">
          <div className="bg-[#F4F0E8] max-w-xl w-full p-6 sm:p-8 border border-[#D7D0C3] shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D7D0C3] pb-3 mb-4">
              <h3
                className="text-xl sm:text-2xl font-serif text-[#17212D]"
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              >
                AOUJ Size &amp; Age Guide
              </h3>
              <button
                onClick={() => setShowSizeModal(false)}
                className="text-xs font-sans uppercase tracking-widest text-[#344354] hover:text-[#B89B68] cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex gap-2 border-b border-[#D7D0C3]/60 pb-3 mb-4">
              <button
                type="button"
                onClick={() => setSizeModalTab("girls")}
                className={`text-xs font-sans px-3 py-1.5 uppercase tracking-wider cursor-pointer ${
                  sizeModalTab === "girls"
                    ? "bg-[#17212D] text-[#F4F0E8]"
                    : "bg-[#F4F0E8] text-[#344354]"
                }`}
              >
                Girls (New Born to XL)
              </button>
              <button
                type="button"
                onClick={() => setSizeModalTab("women")}
                className={`text-xs font-sans px-3 py-1.5 uppercase tracking-wider cursor-pointer ${
                  sizeModalTab === "women"
                    ? "bg-[#17212D] text-[#F4F0E8]"
                    : "bg-[#F4F0E8] text-[#344354]"
                }`}
              >
                Women (Small to XL)
              </button>
            </div>

            {sizeModalTab === "girls" ? (
              <div className="space-y-4 text-xs font-sans text-[#17212D]">
                <p className="text-[#1E293B]">
                  Measurements in inches. Children&apos;s pieces are tailored with gentle comfort linings and growth seam margins.
                </p>

                <div className="overflow-x-auto max-h-72">
                  <table className="w-full border-collapse border border-[#D7D0C3] text-center text-xs">
                    <thead className="sticky top-0 bg-[#F4F0E8]">
                      <tr className="text-[#17212D]">
                        <th className="p-2 border border-[#D7D0C3]">Age / Size</th>
                        <th className="p-2 border border-[#D7D0C3]">Chest (in)</th>
                        <th className="p-2 border border-[#D7D0C3]">Length (in)</th>
                        <th className="p-2 border border-[#D7D0C3]">Trouser (in)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-2 border border-[#D7D0C3] font-medium">New Born (0-3 M)</td>
                        <td className="p-2 border border-[#D7D0C3]">17 - 18</td>
                        <td className="p-2 border border-[#D7D0C3]">13 - 14</td>
                        <td className="p-2 border border-[#D7D0C3]">12 - 13</td>
                      </tr>
                      <tr className="bg-[#F4F0E8]">
                        <td className="p-2 border border-[#D7D0C3] font-medium">3-6 Months</td>
                        <td className="p-2 border border-[#D7D0C3]">18 - 19</td>
                        <td className="p-2 border border-[#D7D0C3]">14 - 15</td>
                        <td className="p-2 border border-[#D7D0C3]">13 - 14</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-[#D7D0C3] font-medium">6-12 Months</td>
                        <td className="p-2 border border-[#D7D0C3]">19 - 20</td>
                        <td className="p-2 border border-[#D7D0C3]">15 - 16</td>
                        <td className="p-2 border border-[#D7D0C3]">14 - 15</td>
                      </tr>
                      <tr className="bg-[#F4F0E8]">
                        <td className="p-2 border border-[#D7D0C3] font-medium">1 Year</td>
                        <td className="p-2 border border-[#D7D0C3]">20 - 21</td>
                        <td className="p-2 border border-[#D7D0C3]">17 - 18</td>
                        <td className="p-2 border border-[#D7D0C3]">16 - 17</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-[#D7D0C3] font-medium">2 Years</td>
                        <td className="p-2 border border-[#D7D0C3]">22 - 23</td>
                        <td className="p-2 border border-[#D7D0C3]">19 - 20</td>
                        <td className="p-2 border border-[#D7D0C3]">18 - 19</td>
                      </tr>
                      <tr className="bg-[#F4F0E8]">
                        <td className="p-2 border border-[#D7D0C3] font-medium">2-3 Years</td>
                        <td className="p-2 border border-[#D7D0C3]">23 - 24</td>
                        <td className="p-2 border border-[#D7D0C3]">21 - 22</td>
                        <td className="p-2 border border-[#D7D0C3]">20 - 21</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-[#D7D0C3] font-medium">3-4 Years</td>
                        <td className="p-2 border border-[#D7D0C3]">24 - 25</td>
                        <td className="p-2 border border-[#D7D0C3]">23 - 24</td>
                        <td className="p-2 border border-[#D7D0C3]">22 - 23</td>
                      </tr>
                      <tr className="bg-[#F4F0E8]">
                        <td className="p-2 border border-[#D7D0C3] font-medium">4-5 Years</td>
                        <td className="p-2 border border-[#D7D0C3]">25 - 26</td>
                        <td className="p-2 border border-[#D7D0C3]">25 - 26</td>
                        <td className="p-2 border border-[#D7D0C3]">24 - 25</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-[#D7D0C3] font-medium">5-6 Years</td>
                        <td className="p-2 border border-[#D7D0C3]">26 - 27</td>
                        <td className="p-2 border border-[#D7D0C3]">27 - 28</td>
                        <td className="p-2 border border-[#D7D0C3]">26 - 27</td>
                      </tr>
                      <tr className="bg-[#F4F0E8]">
                        <td className="p-2 border border-[#D7D0C3] font-medium">7-8 Years</td>
                        <td className="p-2 border border-[#D7D0C3]">28 - 29</td>
                        <td className="p-2 border border-[#D7D0C3]">29 - 30</td>
                        <td className="p-2 border border-[#D7D0C3]">28 - 29</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-[#D7D0C3] font-medium">9-10 Years</td>
                        <td className="p-2 border border-[#D7D0C3]">30 - 31</td>
                        <td className="p-2 border border-[#D7D0C3]">32 - 33</td>
                        <td className="p-2 border border-[#D7D0C3]">31 - 32</td>
                      </tr>
                      <tr className="bg-[#F4F0E8]">
                        <td className="p-2 border border-[#D7D0C3] font-medium">11-12 Years</td>
                        <td className="p-2 border border-[#D7D0C3]">32 - 33</td>
                        <td className="p-2 border border-[#D7D0C3]">34 - 35</td>
                        <td className="p-2 border border-[#D7D0C3]">33 - 34</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-[#D7D0C3] font-medium">Extra Large (Teen)</td>
                        <td className="p-2 border border-[#D7D0C3]">34 - 36</td>
                        <td className="p-2 border border-[#D7D0C3]">36 - 38</td>
                        <td className="p-2 border border-[#D7D0C3]">35 - 37</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-[#F4F0E8] border border-[#B89B68]/30">
                  <p className="text-[11px] text-[#344354]">
                    <strong>Custom Tailored Sizing:</strong> Select &quot;Customized Size&quot; and enter your child&apos;s height, chest, or length to receive a tailor-made fit without additional charges.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs font-sans text-[#17212D]">
                <p className="text-[#1E293B]">
                  Standard women sizing in inches. Custom tailored orders available on request.
                </p>
                <table className="w-full border-collapse border border-[#D7D0C3] text-center text-xs">
                  <thead>
                    <tr className="bg-[#F4F0E8] text-[#17212D]">
                      <th className="p-2 border border-[#D7D0C3]">Size</th>
                      <th className="p-2 border border-[#D7D0C3]">Chest</th>
                      <th className="p-2 border border-[#D7D0C3]">Waist</th>
                      <th className="p-2 border border-[#D7D0C3]">Hips</th>
                      <th className="p-2 border border-[#D7D0C3]">Shirt Length</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-2 border border-[#D7D0C3] font-medium">Small (S)</td>
                      <td className="p-2 border border-[#D7D0C3]">38</td>
                      <td className="p-2 border border-[#D7D0C3]">34</td>
                      <td className="p-2 border border-[#D7D0C3]">40</td>
                      <td className="p-2 border border-[#D7D0C3]">38</td>
                    </tr>
                    <tr className="bg-[#F4F0E8]">
                      <td className="p-2 border border-[#D7D0C3] font-medium">Medium (M)</td>
                      <td className="p-2 border border-[#D7D0C3]">41</td>
                      <td className="p-2 border border-[#D7D0C3]">37</td>
                      <td className="p-2 border border-[#D7D0C3]">43</td>
                      <td className="p-2 border border-[#D7D0C3]">39</td>
                    </tr>
                    <tr>
                      <td className="p-2 border border-[#D7D0C3] font-medium">Large (L)</td>
                      <td className="p-2 border border-[#D7D0C3]">44</td>
                      <td className="p-2 border border-[#D7D0C3]">40</td>
                      <td className="p-2 border border-[#D7D0C3]">46</td>
                      <td className="p-2 border border-[#D7D0C3]">40</td>
                    </tr>
                    <tr className="bg-[#F4F0E8]">
                      <td className="p-2 border border-[#D7D0C3] font-medium">Extra Large (XL)</td>
                      <td className="p-2 border border-[#D7D0C3]">47</td>
                      <td className="p-2 border border-[#D7D0C3]">43</td>
                      <td className="p-2 border border-[#D7D0C3]">49</td>
                      <td className="p-2 border border-[#D7D0C3]">41</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setShowSizeModal(false)}
                className="px-6 py-2.5 bg-[#17212D] text-[#F4F0E8] text-xs uppercase tracking-widest font-sans cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX ZOOM MODAL */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-fadeIn select-none"
        >
          {/* Lightbox Header */}
          <div className="flex items-center justify-between text-white border-b border-white/10 pb-3">
            <div>
              <p className="text-[10px] uppercase font-sans tracking-[0.2em] text-[#D7D0C3]">
                HIGH-RESOLUTION ZOOM VIEW
              </p>
              <h4
                className="text-lg sm:text-xl font-serif text-[#F4F0E8]"
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              >
                {product.name}
              </h4>
              <p className="text-xs text-white/60 font-sans">
                Photograph {activeImageIndex + 1} of {product.images.length}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Zoom Level Switcher */}
              <div className="flex items-center bg-white/10 rounded-none border border-white/20 overflow-hidden text-xs font-sans">
                <button
                  type="button"
                  onClick={() => setLightboxZoom(1)}
                  className={`px-3 py-1.5 transition-colors cursor-pointer ${
                    lightboxZoom === 1
                      ? "bg-[#B89B68] text-[#F4F0E8] font-semibold"
                      : "text-white/70 hover:bg-white/10"
                  }`}
                >
                  1x
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxZoom(2)}
                  className={`px-3 py-1.5 transition-colors cursor-pointer ${
                    lightboxZoom === 2
                      ? "bg-[#B89B68] text-[#F4F0E8] font-semibold"
                      : "text-white/70 hover:bg-white/10"
                  }`}
                >
                  2x Zoom
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxZoom(3)}
                  className={`px-3 py-1.5 transition-colors cursor-pointer ${
                    lightboxZoom === 3
                      ? "bg-[#B89B68] text-[#F4F0E8] font-semibold"
                      : "text-white/70 hover:bg-white/10"
                  }`}
                >
                  3x Ultra
                </button>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => {
                  setIsLightboxOpen(false);
                  setLightboxZoom(1);
                }}
                className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-none border border-white/20 transition-colors cursor-pointer"
                title="Close Zoom View (Esc)"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Lightbox Center Image & Navigation */}
          <div className="relative flex-1 flex items-center justify-center overflow-auto p-4 my-2">
            {/* Prev Image Button */}
            {product.images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImageIndex((prev) =>
                    prev > 0 ? prev - 1 : product.images.length - 1
                  );
                }}
                className="absolute left-2 sm:left-6 z-20 p-3 bg-black/60 hover:bg-[#B89B68] text-white rounded-full transition-colors cursor-pointer border border-white/20 shadow-lg"
                title="Previous Photograph"
              >
                <ChevronLeft size={22} />
              </button>
            )}

            {/* Interactive Zoomable Image */}
            <div
              onClick={() =>
                setLightboxZoom((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : 1))
              }
              className="relative max-w-full max-h-full transition-transform duration-300 ease-out"
              style={{
                transform: `scale(${lightboxZoom})`,
                cursor: lightboxZoom > 1 ? "grab" : "zoom-in",
              }}
              title="Click photo to cycle 1x ➔ 2x ➔ 3x zoom"
            >
              <Image
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                width={1200}
                height={1600}
                className="max-h-[72vh] w-auto object-contain shadow-2xl select-none"
                unoptimized
                priority
              />
            </div>

            {/* Next Image Button */}
            {product.images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImageIndex((prev) =>
                    prev < product.images.length - 1 ? prev + 1 : 0
                  );
                }}
                className="absolute right-2 sm:right-6 z-20 p-3 bg-black/60 hover:bg-[#B89B68] text-white rounded-full transition-colors cursor-pointer border border-white/20 shadow-lg"
                title="Next Photograph"
              >
                <ChevronRight size={22} />
              </button>
            )}
          </div>

          {/* Lightbox Bottom Thumbnails Carousel (Up to 7 images) */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto py-2 border-t border-white/10">
            {product.images.map((img, idx) => (
              <button
                key={img + idx}
                type="button"
                onClick={() => {
                  setActiveImageIndex(idx);
                  setLightboxZoom(1);
                }}
                className={`relative w-12 h-16 sm:w-14 sm:h-18 rounded-none overflow-hidden transition-all cursor-pointer border ${
                  activeImageIndex === idx
                    ? "border-[#B89B68] ring-2 ring-[#B89B68] scale-105 opacity-100"
                    : "border-white/20 opacity-40 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`Thumbnail ${idx + 1}`}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </button>
            ))}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
