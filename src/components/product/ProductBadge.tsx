import React from "react";

interface ProductBadgeProps {
  type: string;
  className?: string;
}

export const ProductBadge: React.FC<ProductBadgeProps> = ({ type, className = "" }) => {
  const isSoldOut = type === "SOLD OUT" || type === "OUT OF STOCK";
  const isSaleOrDiscount = type === "SALE" || type.includes("%") || type.includes("OFF");

  let badgeStyle = "bg-[#17212D] text-[#F4F0E8] border border-[#17212D]";
  if (isSoldOut) {
    badgeStyle = "bg-[#8B1E1E] text-[#F4F0E8] border border-[#8B1E1E]";
  } else if (isSaleOrDiscount) {
    badgeStyle = "bg-[#B89B68] text-[#F4F0E8] border border-[#B89B68]";
  } else if (type === "BEST SELLER") {
    badgeStyle = "bg-[#344354] text-[#F4F0E8] border border-[#344354]";
  }

  return (
    <span
      className={`inline-block px-2 py-0.5 text-[9px] uppercase tracking-[0.16em] font-medium shadow-xs ${badgeStyle} ${className}`}
    >
      {type}
    </span>
  );
};
