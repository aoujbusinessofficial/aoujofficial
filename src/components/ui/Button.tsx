import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "champagne" | "link";
  size?: "sm" | "md" | "lg";
  href?: string;
  withArrow?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  href,
  withArrow = false,
  children,
  className = "",
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center justify-center font-sans tracking-[0.18em] uppercase transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B89B68] cursor-pointer group disabled:opacity-50 disabled:cursor-not-allowed select-none";

  const sizeStyles = {
    sm: "text-[11px] py-2 px-4 gap-2",
    md: "text-[12px] py-3 px-6 sm:px-7 gap-2.5",
    lg: "text-[13px] py-3.5 px-8 sm:px-9 gap-3",
  };

  const variantStyles = {
    primary:
      "bg-[#17212D] text-[#F4F0E8] border border-[#17212D] hover:bg-[#344354] hover:text-[#F4F0E8] hover:border-[#344354] active:scale-[0.99]",
    secondary:
      "bg-[#F4F0E8] text-[#17212D] border border-[#D7D0C3] hover:bg-[#17212D] hover:text-[#F4F0E8] hover:border-[#17212D] active:scale-[0.99]",
    outline:
      "bg-transparent text-[#17212D] border border-[#17212D] hover:bg-[#17212D] hover:text-[#F4F0E8] hover:border-[#17212D] active:scale-[0.99]",
    champagne:
      "bg-[#B89B68] text-[#F4F0E8] border border-[#B89B68] hover:bg-[#7D6444] hover:text-[#F4F0E8] hover:border-[#7D6444] active:scale-[0.99]",
    link:
      "bg-transparent text-[#17212D] p-0 border-b border-transparent hover:border-[#B89B68] hover:text-[#B89B68] tracking-[0.16em]",
  };

  const appliedClass = `${baseStyles} ${variant !== "link" ? sizeStyles[size] : "text-[11px] sm:text-[12px] py-1 gap-1.5 font-medium"} ${variantStyles[variant]} ${className}`;

  const content = (
    <>
      <span>{children}</span>
      {withArrow && (
        <ArrowRight
          size={14}
          strokeWidth={1.75}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={appliedClass}>
        {content}
      </Link>
    );
  }

  return (
    <button className={appliedClass} {...props}>
      {content}
    </button>
  );
};
