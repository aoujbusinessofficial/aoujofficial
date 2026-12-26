"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/login");
  }, [router]);

  return (
    <div className="min-h-screen bg-[#17212D] flex items-center justify-center text-[#F4F0E8]">
      <div className="text-center space-y-3">
        <div className="w-8 h-8 border-2 border-[#B89B68] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs uppercase font-sans tracking-[0.2em] text-[#D1BC91]">
          Redirecting to Atelier Sign In...
        </p>
      </div>
    </div>
  );
}
