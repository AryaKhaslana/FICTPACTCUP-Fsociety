"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Sun } from "lucide-react";

const emptySubscribe = () => () => {};

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div className="w-10 h-10 p-2 rounded-full opacity-0 pointer-events-none" aria-hidden="true" />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#FFB800]"
      aria-label="Toggle Dark Mode"
      type="button"
    >
      {isDark ? (
        <Sun size={24} className="text-yellow-400 animate-in spin-in-180 duration-300" />
      ) : (
        <img
          src="/moon.png"
          alt="Bulan"
          className="w-7 h-7 object-contain brightness-0 dark:brightness-100"
        />
      )}
    </button>
  );
}