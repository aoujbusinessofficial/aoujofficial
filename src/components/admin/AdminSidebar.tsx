"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminAuth } from "@/context/AdminAuthContext";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Tag,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  User,
  Image as ImageIcon,
} from "lucide-react";

export const AdminSidebar: React.FC = () => {
  const pathname = usePathname();
  const { admin, logout } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: "Overview", href: "/admin", icon: <LayoutDashboard size={18} /> },
    { label: "Orders", href: "/admin/orders", icon: <ShoppingBag size={18} /> },
    { label: "Products", href: "/admin/products", icon: <Package size={18} /> },
    { label: "Clients", href: "/admin/users", icon: <Users size={18} /> },
    { label: "Promos & Sale", href: "/admin/promos", icon: <Tag size={18} /> },
    { label: "Section Images", href: "/admin/sections", icon: <ImageIcon size={18} /> },
    { label: "My Profile", href: "/admin/profile", icon: <User size={18} /> },
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#17212D] text-[#F4F0E8] border-b border-[#344354]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-1.5 text-[#D1BC91] hover:text-[#F4F0E8]"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
          <span
            className="font-serif text-lg tracking-widest text-[#F4F0E8]"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            AOUJ <span className="text-xs uppercase text-[#B89B68] font-sans tracking-normal">ADMIN</span>
          </span>
        </div>
        <Link
          href="/"
          className="text-xs font-sans text-[#D1BC91] hover:text-[#F4F0E8] flex items-center gap-1"
        >
          <span>Store</span>
          <ExternalLink size={12} />
        </Link>
      </div>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#17212D] text-[#F4F0E8] border-r border-[#344354] flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Header Brand */}
          <div className="p-6 border-b border-[#344354]/80 flex items-center justify-between">
            <div>
              <Link href="/admin" className="block">
                <span
                  className="font-serif text-2xl tracking-[0.2em] text-[#F4F0E8] font-medium block"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                >
                  AOUJ
                </span>
                <span className="text-[9px] font-sans uppercase tracking-[0.25em] text-[#B89B68] block mt-0.5">
                  ATELIER MANAGEMENT
                </span>
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1 text-[#D1BC91] hover:text-[#F4F0E8]"
            >
              <X size={18} />
            </button>
          </div>

          {/* Admin User Badge */}
          <Link
            href="/admin/profile"
            onClick={() => setMobileOpen(false)}
            className="px-6 py-4 bg-[#1A140A] border-b border-[#344354]/50 flex items-center gap-3 hover:bg-[#221a0d] transition-colors group cursor-pointer block"
            title="Manage Admin Profile & Security"
          >
            <div className="flex items-center gap-3">
              {admin?.avatarUrl ? (
                <img
                  src={admin.avatarUrl}
                  alt={admin.fullName || "Admin"}
                  className="w-8 h-8 rounded-full object-cover border border-[#B89B68] shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#B89B68] text-[#F4F0E8] font-serif text-sm flex items-center justify-center font-medium shrink-0">
                  {admin?.fullName?.charAt(0) || "A"}
                </div>
              )}
              <div className="overflow-hidden flex-1">
                <p className="text-xs font-sans font-medium text-[#F4F0E8] truncate group-hover:text-[#B89B68] transition-colors">
                  {admin?.fullName || "Administrator"}
                </p>
                <p className="text-[10px] font-sans text-[#B89B68] flex items-center gap-1">
                  <ShieldCheck size={11} /> Master Admin
                </p>
              </div>
            </div>
          </Link>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1.5">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-sans tracking-wide transition-all ${
                    isActive
                      ? "bg-[#B89B68] text-[#F4F0E8] font-medium shadow-sm"
                      : "text-[#D7D0C3]/80 hover:text-[#F4F0E8] hover:bg-[#344354]/40"
                  }`}
                >
                  <span className={isActive ? "text-[#F4F0E8]" : "text-[#B89B68]"}>
                    {link.icon}
                  </span>
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#344354] space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between w-full px-3.5 py-2 text-xs font-sans text-[#D7D0C3]/70 hover:text-[#F4F0E8] transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink size={14} />
              <span>Live Storefront</span>
            </span>
            <span className="text-[9px] uppercase tracking-wider text-[#B89B68] px-1.5 py-0.5 border border-[#B89B68]/40">
              OPEN
            </span>
          </Link>

          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 w-full px-3.5 py-2 text-xs font-sans text-red-400 hover:text-red-300 hover:bg-red-950/20 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
