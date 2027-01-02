"use client";

import { useEffect, useRef } from "react";

const AWAY_MESSAGES = [
  "Hey gorgeous, come back! ✨",
  "Your wishlist is waiting! 💕",
];

export function TabTitleAnimator() {
  const originalTitleRef = useRef<string>("AOUJ Official");

  useEffect(() => {
    originalTitleRef.current = document.title || "AOUJ Official";
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let index = 0;

    const startAnimation = () => {
      if (intervalId) clearInterval(intervalId);
      originalTitleRef.current = document.title || "AOUJ Official";
      index = 0;
      document.title = AWAY_MESSAGES[index];

      intervalId = setInterval(() => {
        index = (index + 1) % AWAY_MESSAGES.length;
        document.title = AWAY_MESSAGES[index];
      }, 2000);
    };

    const stopAnimation = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
      document.title = originalTitleRef.current || "AOUJ Official";
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        startAnimation();
      } else {
        stopAnimation();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return null;
}
