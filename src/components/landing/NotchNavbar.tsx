"use client";

import { useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";

export default function NotchNavbar() {
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <header
      className="notch"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <a href="#hero" className="soko-brand" onClick={() => setOpen(false)}>
        <span aria-hidden="true">S</span>SokoAI
      </a>
      <nav
        aria-label="Navigation"
        id="soko-nav"
        data-open={open}
        onClick={() => setOpen(false)}
      >
        <a href="#showcase">Boutiques</a>
        <a href="#solutions">Comment ça marche</a>
        <a href="/studiohtml">Studio HTML</a>
      </nav>
      <button
        aria-label="Changer de thème"
        className="theme"
        onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}
      >
        <Sun size={18} />
        <Moon size={18} />
      </button>
      <a className="open-studio" href="/studio">
        Studio <ArrowUpRight size={17} />
      </a>
      <button
        className="nav-toggle"
        aria-label="Menu"
        aria-controls="soko-nav"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>
  );
}
