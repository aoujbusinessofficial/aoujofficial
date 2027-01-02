"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { X, Send } from "lucide-react";

export function FloatingWhatsAppWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isClient, setIsClient] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    isDragging: boolean;
    hasMoved: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({
    isDragging: false,
    hasMoved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragRef.current = {
      isDragging: true,
      hasMoved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.isDragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.hasMoved = true;
    }
    setOffset({
      x: dragRef.current.origX + dx,
      y: dragRef.current.origY + dy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.isDragging) return;
    dragRef.current.isDragging = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
    if (!dragRef.current.hasMoved) {
      setIsOpen((prev) => !prev);
    }
  };

  if (!isClient || pathname?.startsWith("/admin")) return null;

  const officialNumber = "923226224786";
  const advisorName = "Customer Care Team";

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const finalMsg =
      message.trim() ||
      "Hello, I would like more information about the AOUJ collection.";
    const encoded = encodeURIComponent(finalMsg);
    window.open(`https://wa.me/${officialNumber}?text=${encoded}`, "_blank");
    setMessage("");
    setIsOpen(false);
  };

  const handleQuickQuestion = (quickText: string) => {
    const encoded = encodeURIComponent(quickText);
    window.open(`https://wa.me/${officialNumber}?text=${encoded}`, "_blank");
    setIsOpen(false);
  };

  return (
    <div
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end"
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
    >
      {/* POPUP CHAT WINDOW */}
      {isOpen && (
        <div className="mb-3 w-[310px] sm:w-[340px] bg-[#F4F0E8] border border-[#D7D0C3] shadow-2xl rounded-sm overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200">
          {/* Header */}
          <div className="bg-[#17212D] text-[#F4F0E8] p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src="/aouj-concierge-logo.jpg"
                  alt="AOUJ"
                  className="w-9 h-9 rounded-full object-contain bg-white p-0.5 border border-[#B89B68]/40"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#17212D]" />
              </div>
              <div>
                <h4 className="text-xs font-serif tracking-wide text-white">
                  AOUJ Couture Concierge
                </h4>
                <p className="text-[10px] text-emerald-400 font-sans flex items-center gap-1">
                  <span>●</span> Online | {advisorName}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[#D7D0C3] hover:text-white transition-colors cursor-pointer p-1"
              aria-label="Close chat"
            >
              <X size={16} />
            </button>
          </div>

          {/* Chat Body */}
          <div className="p-4 bg-[#F5EFE6]/60 space-y-3 max-h-[300px] overflow-y-auto text-xs font-sans">
            <div className="bg-white p-3 rounded-tr-md rounded-br-md rounded-bl-md border border-[#D7D0C3]/60 shadow-xs text-[#17212D] space-y-1.5">
              <p className="font-medium text-[#B89B68] text-[11px]">
                Welcome to AOUJ!
              </p>
              <p className="text-[11.5px] leading-relaxed text-[#344354]">
                You are speaking with our <strong>{advisorName}</strong>. Please feel free to reach out for fabric composition, custom size measurements, or order verification.
              </p>
              <span className="text-[9.5px] text-[#1E293B] block text-right">
                AOUJ Atelier
              </span>
            </div>

            {/* Quick Prompts */}
            <div className="space-y-1.5 pt-1">
              <p className="text-[10px] uppercase tracking-wider text-[#B89B68] font-semibold">
                Quick Inquiries:
              </p>
              <button
                type="button"
                onClick={() =>
                  handleQuickQuestion(
                    "Hello AOUJ Customer Care Team, I would like to inquire about fabric quality and delivery time."
                  )
                }
                className="w-full text-left p-2 bg-white hover:bg-[#F4F0E8] border border-[#D7D0C3] text-[11px] text-[#17212D] transition-colors cursor-pointer"
              >
                🧵 Fabric &amp; Delivery Inquiry
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickQuestion(
                    "Hello AOUJ Customer Care Team, I have placed an order and would like to share my payment receipt."
                  )
                }
                className="w-full text-left p-2 bg-white hover:bg-[#F4F0E8] border border-[#D7D0C3] text-[11px] text-[#17212D] transition-colors cursor-pointer"
              >
                💳 Share Payment Receipt
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickQuestion(
                    "Hello AOUJ Customer Care Team, is custom sizing or an unstitched option available?"
                  )
                }
                className="w-full text-left p-2 bg-white hover:bg-[#F4F0E8] border border-[#D7D0C3] text-[11px] text-[#17212D] transition-colors cursor-pointer"
              >
                📏 Custom Stitching Inquiry
              </button>
            </div>
          </div>

          {/* Chat Input */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-[#F4F0E8] border-t border-[#D7D0C3] flex items-center gap-2"
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 bg-white border border-[#D7D0C3] px-3 py-2 text-xs text-[#17212D] focus:outline-none focus:border-[#B89B68] font-sans"
            />
            <button
              type="submit"
              className="w-8 h-8 bg-[#25D366] hover:bg-[#20ba5a] text-white flex items-center justify-center rounded-sm transition-colors cursor-pointer shrink-0 shadow-sm"
              aria-label="Send WhatsApp message"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        aria-label="Chat on WhatsApp"
        className="group relative flex items-center justify-center bg-[#25D366] hover:bg-[#20ba5a] text-white p-3.5 rounded-full shadow-xl transition-shadow duration-300 hover:scale-105 cursor-grab active:cursor-grabbing touch-none select-none"
      >
        <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
        </span>
        <svg
          viewBox="0 0 32 32"
          className="w-6 h-6 fill-white shrink-0"
          aria-hidden="true"
        >
          <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.347.613 4.64 1.773 6.667L2.667 29.333l6.827-1.787A13.28 13.28 0 0 0 16.004 29.333c7.36 0 13.333-5.973 13.333-13.333S23.364 2.667 16.004 2.667zm7.773 18.88c-.32.907-1.88 1.733-2.613 1.84-.693.107-1.573.147-2.547-.16-.587-.187-1.347-.44-2.32-.867-4.08-1.76-6.747-5.867-6.947-6.133-.2-.267-1.653-2.2-1.653-4.2s1.04-2.987 1.413-3.387c.373-.4.813-.507 1.08-.507h.773c.253 0 .587-.093.92.707.347.827 1.173 2.867 1.28 3.08.107.213.173.453.027.72-.133.267-.2.44-.4.68-.2.24-.427.533-.6.72-.2.2-.413.427-.173.84.24.4 1.067 1.76 2.293 2.853 1.573 1.4 2.893 1.84 3.307 2.04.413.2.653.173.893-.107.24-.28 1.027-1.2 1.307-1.613.28-.413.547-.347.92-.2.373.147 2.387 1.12 2.8 1.333.413.213.68.307.787.48.107.173.107 1-.213 1.907z" />
        </svg>
      </button>
    </div>
  );
}
