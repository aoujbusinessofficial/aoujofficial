"use client";

import React from "react";
import { motion } from "framer-motion";
import { Truck, PackageCheck, ShieldCheck, Headphones } from "lucide-react";
import { benefitsData } from "@/data/content";

export const Benefits: React.FC = () => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Truck":
        return <Truck size={24} strokeWidth={1.25} className="text-[#17212D]" />;
      case "PackageCheck":
        return <PackageCheck size={24} strokeWidth={1.25} className="text-[#17212D]" />;
      case "ShieldCheck":
        return <ShieldCheck size={24} strokeWidth={1.25} className="text-[#17212D]" />;
      case "Headphones":
        return <Headphones size={24} strokeWidth={1.25} className="text-[#17212D]" />;
      default:
        return null;
    }
  };

  return (
    <section className="py-10 sm:py-14 bg-[#F4F0E8] border-t border-b border-[#D7D0C3]/50">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:divide-x lg:divide-[#D7D0C3]/60">
          {benefitsData.map((benefit, index) => (
            <motion.div
              key={benefit.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.45, delay: index * 0.08, ease: "easeOut" }}
              className={`flex flex-col items-center text-center px-3 sm:px-4 ${
                index !== 0 ? "lg:pl-8" : ""
              }`}
            >
              <div className="mb-3 p-2.5 rounded-full bg-[#F4F0E8] text-[#17212D]">
                {getIcon(benefit.iconName)}
              </div>
              <h4 className="text-[11px] sm:text-xs font-sans font-medium uppercase tracking-[0.2em] text-[#17212D]">
                {benefit.title}
              </h4>
              <p className="text-xs font-sans font-light text-[#344354]/70 mt-1 max-w-[200px]">
                {benefit.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
