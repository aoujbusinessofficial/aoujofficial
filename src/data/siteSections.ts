export interface SiteSectionConfig {
  key: string;
  label: string;
  group: "Hero" | "Categories" | "Editorial & Split" | "Instagram";
  dimensions: string;
  aspectClass: string;
  defaultImage: string;
}

export const SITE_SECTIONS: SiteSectionConfig[] = [
  {
    key: "hero-slide-1",
    label: "Hero Slide 1 — Rise In Your Own Way",
    group: "Hero",
    dimensions: "1800 × 900 px (Wide Landscape)",
    aspectClass: "aspect-[21/9]",
    defaultImage:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=85&w=1800&auto=format&fit=crop",
  },
  {
    key: "hero-slide-2",
    label: "Hero Slide 2 — Poetic Minimalism",
    group: "Hero",
    dimensions: "1800 × 900 px (Wide Landscape)",
    aspectClass: "aspect-[21/9]",
    defaultImage:
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=85&w=1800&auto=format&fit=crop",
  },
  {
    key: "hero-slide-3",
    label: "Hero Slide 3 — Little Heirs of Grace",
    group: "Hero",
    dimensions: "1800 × 900 px (Wide Landscape)",
    aspectClass: "aspect-[21/9]",
    defaultImage:
      "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?q=85&w=1800&auto=format&fit=crop",
  },
  {
    key: "category-women",
    label: "Category Card — Women",
    group: "Categories",
    dimensions: "900 × 1200 px (3:4 Portrait)",
    aspectClass: "aspect-[3/4]",
    defaultImage:
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop",
  },
  {
    key: "category-girls",
    label: "Category Card — Girls",
    group: "Categories",
    dimensions: "900 × 1200 px (3:4 Portrait)",
    aspectClass: "aspect-[3/4]",
    defaultImage:
      "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?q=80&w=900&auto=format&fit=crop",
  },
  {
    key: "category-family",
    label: "Category Card — Family",
    group: "Categories",
    dimensions: "900 × 1200 px (3:4 Portrait)",
    aspectClass: "aspect-[3/4]",
    defaultImage:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=900&auto=format&fit=crop",
  },
  {
    key: "editorial-banner",
    label: "Editorial Banner — Craftsmanship",
    group: "Editorial & Split",
    dimensions: "1600 × 900 px (16:9 Landscape)",
    aspectClass: "aspect-[16/9]",
    defaultImage:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600&auto=format&fit=crop",
  },
  {
    key: "collection-split-1",
    label: "Collection Split — Left Feature",
    group: "Editorial & Split",
    dimensions: "900 × 1125 px (4:5 Portrait)",
    aspectClass: "aspect-[4/5]",
    defaultImage:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=900&auto=format&fit=crop",
  },
  {
    key: "collection-split-2",
    label: "Collection Split — Right Feature",
    group: "Editorial & Split",
    dimensions: "900 × 1125 px (4:5 Portrait)",
    aspectClass: "aspect-[4/5]",
    defaultImage:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=900&auto=format&fit=crop",
  },
];
