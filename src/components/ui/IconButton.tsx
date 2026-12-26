import React from "react";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "ghost" | "circle-dark" | "circle-light" | "wishlist";
  size?: "sm" | "md" | "lg";
  ariaLabel: string;
  isActive?: boolean;
  children: React.ReactNode;
  badge?: number | string;
  className?: string;
}

export const IconButton: React.FC<IconButtonProps> = ({
  variant = "ghost",
  size = "md",
  ariaLabel,
  isActive = false,
  children,
  badge,
  className = "",
  ...props
}) => {
  const sizeStyles = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
  };

  const variantStyles = {
    ghost:
      "text-[#17212D] hover:text-[#B89B68] hover:bg-[#F4F0E8]/50 active:scale-95 transition-all duration-200",
    "circle-dark":
      "bg-[#17212D] text-[#F4F0E8] border border-[#344354] hover:bg-[#344354] hover:border-[#B89B68] active:scale-95 transition-all duration-200 shadow-sm",
    "circle-light":
      "bg-[#F4F0E8] text-[#17212D] border border-[#D7D0C3] hover:bg-[#F4F0E8] hover:border-[#B89B68] active:scale-95 transition-all duration-200 shadow-sm",
    wishlist: `rounded-full transition-all duration-300 ${
      isActive
        ? "bg-[#F4F0E8] text-[#B89B68] shadow-md"
        : "bg-[#F4F0E8]/80 backdrop-blur-sm text-[#17212D] hover:bg-[#F4F0E8] hover:text-[#B89B68]"
    }`,
  };

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B89B68] ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
      {badge !== undefined && (
        <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] rounded-full bg-[#17212D] text-[#F4F0E8] text-[10px] font-sans font-medium flex items-center justify-center px-1 border border-[#F4F0E8]">
          {badge}
        </span>
      )}
    </button>
  );
};
