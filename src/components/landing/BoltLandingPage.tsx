"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowRight, Dices } from "lucide-react";
import AnimatedGradient from "@/components/animated-gradient";
import TextWordFlip from "@/components/text-word-flip";
import NotchNavbar from "./NotchNavbar";
import { ShoppingDemo } from "./ShoppingDemo";
import { StoreShowcaseMarquee } from "./StoreShowcaseMarquee";
import AnimatedFooter from "./AnimatedFooter";
import "./soko.css";

const examples = [
  [
    "Mode",
    "naya.webp",
    "Une boutique de robes en wax à Dakar, avec des photos en pleine page, paiement Wave et livraison aux Almadies.",
  ],
  [
    "Beauté",
    "skincare_aya.jpg",
    "Des soins naturels au karité à Abidjan. Je veux un catalogue aux tons crème et des commandes par WhatsApp.",
  ],
  [
    "Sneakers",
    "sneaker_dakar.jpg",
    "Une sélection de sneakers à Lomé, avec un choix de pointures et le paiement à la livraison.",
  ],
  [
    "High-tech",
    "hero_workspace.jpg",
    "Des ordinateurs et accessoires à Cotonou, avec des fiches techniques et le paiement par Mobile Money.",
  ],
];
const words = ["ta boutique.", "ta vitrine.", "ton shop."];
const lava = { preset: "Lava", speed: 0 } as const;

export function BoltLandingPage({
  studio,
}: {
  studio: "/studio" | "/studioreact";
}) {
  const [prompt, setPrompt] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const handleScrollToBuilder = () => {
    input.current?.focus({ preventScroll: true });
    document.getElementById("hero")?.scrollIntoView();
  };
  const choose = (value: string) => {
    setPrompt(value);
    handleScrollToBuilder();
  };
  return (
    <div className="soko">
      <NotchNavbar />
      <main id="hero" className="soko-hero">
        <div className="lava" aria-hidden="true">
          <AnimatedGradient
            config={lava}
            noise={{ opacity: 0.15 }}
            style={{ zIndex: 0 }}
          />
        </div>
        <div className="intro">
          <h1 aria-label="Décris ton idée. On crée ta boutique.">
            Décris ton idée.
            <br />
            On crée{" "}
            <TextWordFlip
              aria-hidden="true"
              words={words}
              duration={4400}
              letterDelay={0.018}
              wordDelay={0.04}
              paused={!!prompt}
            />
          </h1>
          <p>
            Ton catalogue, tes paiements et tes commandes WhatsApp au même
            endroit.
          </p>
          <form
            action={studio}
            className="brief"
            onSubmit={(e) => {
              if (!prompt.trim()) {
                e.preventDefault();
                input.current?.focus();
              }
            }}
          >
            <textarea
              name="prompt"
              aria-label="Décris ta boutique"
              ref={input}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              required
              maxLength={2000}
              placeholder="Je vends des robes en wax à Dakar. Je veux une boutique élégante…"
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing &&
                  matchMedia("(pointer:fine)").matches
                ) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <div>
              <button
                type="button"
                className="idea"
                onClick={() => {
                  const choices = examples.filter((item) => item[2] !== prompt);
                  choose(
                    choices[Math.floor(Math.random() * choices.length)][2],
                  );
                }}
              >
                <Dices size={18} />
                Inspire-moi
              </button>
              <button className="launch">
                Créer ma boutique <ArrowRight size={18} />
              </button>
            </div>
          </form>
          <div className="examples" aria-label="Exemples de boutiques">
            {examples.map(([name, image, value]) => (
              <button
                key={name}
                aria-pressed={value === prompt}
                onClick={() => choose(value)}
              >
                <span
                  style={{ backgroundImage: "url(/templates/" + image + ")" }}
                />
                {name}
              </button>
            ))}
          </div>
        </div>
        <a href="#showcase" className="explore">
          Explorer les boutiques <ArrowDown size={16} />
        </a>
      </main>
      <StoreShowcaseMarquee onSelectStorePrompt={choose} />
      <ShoppingDemo onStart={() => choose(examples[0][2])} />
      <AnimatedFooter />
    </div>
  );
}
