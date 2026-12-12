"use client";

import { ArrowUp } from "lucide-react";
import { motion } from "framer-motion";

export default function AnimatedFooter() {
  return (
    <footer className="soko-footer">
      <nav aria-label="Pied de page">
        <a href="#hero">
          Créer une boutique <ArrowUp size={16} />
        </a>
        <a href="#showcase">Exemples</a>
        <a href="/studio">Studio guidé</a>
        <a href="/studioreact">Studio React</a>
        <a href="/studiohtml">Studio HTML</a>
      </nav>
      <motion.div
        initial={{ opacity: 0.7 }}
        whileInView={{ opacity: 1 }}
        aria-hidden="true"
      >
        SokoAI
      </motion.div>
    </footer>
  );
}
