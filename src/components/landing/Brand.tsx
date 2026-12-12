"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Soko AI, accueil">
      <svg width="36" height="36" aria-hidden="true" viewBox="0 0 40 40">
        <path
          fill="currentColor"
          d="M3 15 16 2h21L24 15zM3 27l10-10h24L27 27zM3 38l9-9h21l-9 9z"
        />
      </svg>
      Soko AI
    </Link>
  );
}

export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      className="theme-switch"
      aria-label="Changer de thème"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Moon size={19} className="dark:hidden" />
      <Sun size={19} className="hidden dark:block" />
    </button>
  );
}
