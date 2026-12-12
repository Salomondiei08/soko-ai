"use client";

import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Clock,
  Dices,
  MapPin,
  MessageSquare,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import AnimatedGradient from "@/components/animated-gradient";
import TextWordFlip from "@/components/text-word-flip";
import NotchNavbar from "./NotchNavbar";
import { ScrollStack, ScrollStackItem } from "@/components/ScrollStack";
import { StoreShowcaseMarquee } from "./StoreShowcaseMarquee";
import AnimatedFooter from "./AnimatedFooter";
import AppleMotionStudioPreview from "./AppleMotionStudioPreview";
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
      <section
        id="solutions"
        className="relative z-10 w-full bg-black pt-20 pb-16 sm:pt-24 sm:pb-20 border-t border-white/[0.08]"
      >
        {/* Subtle Apple-style ambient spotlights (locally clipped) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/3 top-1/4 w-[600px] h-[600px] rounded-full bg-blue-500/[0.04] blur-[160px]" />
          <div className="absolute right-1/4 bottom-1/4 w-[600px] h-[600px] rounded-full bg-amber-500/[0.04] blur-[160px]" />
        </div>

        {/* Section Header */}
        <div className="max-w-4xl mx-auto px-6 text-center space-y-4 mb-8">
          <div className="inline-flex items-center px-5 py-1.5 rounded-full bg-[#ECECEC] text-xs sm:text-sm font-medium text-neutral-900 shadow-xs">
            Comment ça marche
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.1]">
            Du premier produit
            <span className="text-neutral-500 block mt-1.5 font-semibold">
              à la livraison.
            </span>
          </h2>

          <p className="text-neutral-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed pt-1">
            Choisis le style de ta boutique, tes moyens de paiement et tes zones
            de livraison.
          </p>
        </div>

        {/* The ScrollStack Interactive Deck */}
        <ScrollStack itemStackDistance={22}>
          {/* Card 1: Studio SokoAI (Étape 01) */}
          <ScrollStackItem itemClassName="bg-[#0D0D12] border border-white/[0.12] text-white shadow-[0_30px_90px_rgba(0,0,0,0.95)] p-6 sm:p-10 lg:p-12 relative overflow-hidden">
            {/* Top chamfered light catch */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <div className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-rose-500/[0.08] blur-[100px]" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center h-full">
              <div className="lg:col-span-7 space-y-5 text-left">
                <h3 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                  Décris ton idée.
                  <span className="text-neutral-400 block mt-1 font-medium">
                    Choisis ton style.
                  </span>
                </h3>

                <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-xl">
                  Indique ce que tu vends et où tu livres. Compare les
                  propositions du studio, puis ajuste les couleurs et le
                  catalogue avant de publier.
                </p>

                <div className="pt-2">
                  <button
                    onClick={handleScrollToBuilder}
                    className="px-6 py-3.5 rounded-full bg-white hover:bg-neutral-100 text-black font-semibold text-sm transition-all duration-200 active:scale-95 flex items-center gap-2 shadow-[0_10px_25px_rgba(255,255,255,0.15)] cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-black" />
                    <span>Créer ma boutique maintenant</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>

              {/* Right Visual: Apple Motion Studio Preview (Saisie de l'idée -> Synthèse IA -> Site Déployé) */}
              <div className="lg:col-span-5 w-full flex flex-col items-center justify-center">
                <AppleMotionStudioPreview />
              </div>
            </div>
          </ScrollStackItem>

          {/* Card 2: Paiements Wave & Orange Money (Étape 02 - Activation post-génération) */}
          <ScrollStackItem itemClassName="bg-[#0D0D12] border border-white/[0.12] text-white shadow-[0_30px_90px_rgba(0,0,0,0.95)] p-6 sm:p-10 lg:p-12 relative overflow-hidden">
            {/* Top chamfered light catch */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <div className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-blue-500/[0.08] blur-[100px]" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center h-full">
              <div className="lg:col-span-7 space-y-5 text-left">
                <h3 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                  Wave, Orange Money
                  <span className="text-neutral-400 block mt-1 font-medium">
                    ou paiement à la livraison.
                  </span>
                </h3>

                <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-xl">
                  Sélectionne les moyens de paiement que tu acceptes. Tes
                  clients voient leurs options et le total en FCFA avant de
                  confirmer la commande.
                </p>

                {/* 3 Apple-style Micro-Capsules */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
                    <div className="text-white text-xs font-semibold mb-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      Prêt après génération
                    </div>
                    <p className="text-[12px] text-neutral-400 leading-snug">
                      Activation en 30 secondes chrono
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
                    <div className="text-white text-xs font-semibold mb-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                      Wave & Orange Money
                    </div>
                    <p className="text-[12px] text-neutral-400 leading-snug">
                      Compatible opérateurs UEMOA
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
                    <div className="text-white text-xs font-semibold mb-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Prix en FCFA
                    </div>
                    <p className="text-[12px] text-neutral-400 leading-snug">
                      Notification push & virement direct
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Visual: Luxury Titanium Card & Dynamic Live Activity */}
              <div className="lg:col-span-5 w-full flex flex-col items-center justify-center relative space-y-4">
                {/* Floating Dynamic Island Notification */}
                <div className="w-full max-w-sm rounded-2xl bg-[#16161B]/95 border border-white/[0.12] backdrop-blur-2xl p-4 shadow-[0_20px_40px_rgba(0,0,0,0.8)] z-10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-500 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/30 text-sm">
                        W
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-semibold text-white">
                          Wave Checkout
                        </div>
                        <div className="text-[11px] text-neutral-400">
                          Paiement reçu avec succès
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                      +24 500 FCFA
                    </span>
                  </div>
                </div>

                {/* Tactile Titanium Card */}
                <div className="w-full max-w-sm rounded-2xl bg-gradient-to-br from-[#1E1E24] via-[#141418] to-[#0A0A0E] border border-white/[0.12] p-5 shadow-2xl relative overflow-hidden text-left">
                  {/* Iridescent gloss highlight */}
                  <div className="pointer-events-none absolute -inset-full bg-gradient-to-r from-transparent via-white/[0.04] to-transparent rotate-45 transform translate-x-1/2" />

                  <div className="flex items-center justify-between pb-6">
                    <span className="text-sm font-black tracking-tight text-white">
                      soko<span className="text-orange-500 italic">.pay</span>
                    </span>
                    <span className="text-[10px] tracking-widest uppercase font-semibold text-neutral-400 bg-white/[0.06] px-2 py-0.5 rounded border border-white/[0.08]">
                      COMMERÇANT PRO
                    </span>
                  </div>

                  {/* Embossed gold chip */}
                  <div className="w-9 h-7 rounded bg-gradient-to-tr from-amber-400 via-yellow-200 to-amber-500 shadow-inner border border-amber-300/40 mb-5 relative flex items-center justify-center">
                    <div className="w-full h-px bg-amber-700/30" />
                    <div className="absolute inset-y-0 w-px bg-amber-700/30" />
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-400">
                      Solde disponible
                    </div>
                    <div className="text-xl font-bold tracking-tight text-white">
                      1 428 500 FCFA
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between text-[11px] text-neutral-400 border-t border-white/[0.08] mt-3">
                    <span>ATELIER MODE ABIDJAN</span>
                    <span className="font-mono text-white/70">•••• 8421</span>
                  </div>
                </div>

                {/* Payment Selector Pills */}
                <div className="flex items-center gap-2 pt-1">
                  <span className="px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-medium">
                    ● Wave
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-neutral-400 text-[11px] font-medium">
                    Orange Money
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-neutral-400 text-[11px] font-medium">
                    Cash à la livraison
                  </span>
                </div>
              </div>
            </div>
          </ScrollStackItem>

          {/* Card 3: Commerce Conversationnel WhatsApp (Étape 03) */}
          <ScrollStackItem itemClassName="bg-[#0D0D12] border border-white/[0.12] text-white shadow-[0_30px_90px_rgba(0,0,0,0.95)] p-6 sm:p-10 lg:p-12 relative overflow-hidden">
            {/* Top chamfered light catch */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <div className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-emerald-500/[0.08] blur-[100px]" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center h-full">
              <div className="lg:col-span-7 space-y-5 text-left">
                <h3 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                  Le panier dans WhatsApp.
                  <span className="text-neutral-400 block mt-1 font-medium">
                    Prêt à envoyer.
                  </span>
                </h3>

                <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-xl">
                  Ton client retrouve les articles, les quantités et le total
                  dans un message prêt à envoyer sur WhatsApp.
                </p>

                {/* 3 Apple-style Micro-Capsules */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
                    <div className="text-white text-xs font-semibold mb-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Panier Clé en Main
                    </div>
                    <p className="text-[12px] text-neutral-400 leading-snug">
                      Récapitulatif précis généré sans friction
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
                    <div className="text-white text-xs font-semibold mb-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Articles et quantités
                    </div>
                    <p className="text-[12px] text-neutral-400 leading-snug">
                      Déduction immédiate des pièces en stock
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
                    <div className="text-white text-xs font-semibold mb-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Total en FCFA
                    </div>
                    <p className="text-[12px] text-neutral-400 leading-snug">
                      Le canal n°1 des consommateurs locaux
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Visual: Apple iOS 18 Dynamic Live Activity Widget */}
              <div className="lg:col-span-5 w-full flex flex-col items-center justify-center">
                <div className="w-full max-w-sm rounded-3xl bg-[#141419]/95 border border-white/[0.12] backdrop-blur-2xl p-5 shadow-[0_25px_60px_rgba(0,0,0,0.85)] space-y-4 text-left">
                  {/* Verified Header */}
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                          <span>Soko Wax Boutique</span>
                          <span className="w-3.5 h-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[8px] font-black">
                            ✓
                          </span>
                        </div>
                        <div className="text-[11px] text-emerald-400">
                          En ligne • Réponse immédiate
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-neutral-400 bg-white/[0.05] px-2 py-0.5 rounded-full">
                      WhatsApp Business
                    </span>
                  </div>

                  {/* Refined Product Preview Card */}
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-600 to-rose-600 shrink-0 flex items-center justify-center text-white shadow-md">
                      <ShoppingBag className="w-6 h-6 text-white/90" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        Robe Wax Naya Prestige
                      </div>
                      <div className="text-[11px] text-neutral-400">
                        Taille M • Coton Glacé Ivoire
                      </div>
                      <div className="text-xs font-bold text-white mt-0.5">
                        18 000 FCFA
                      </div>
                    </div>
                  </div>

                  {/* Location & Status Tag */}
                  <div className="flex items-center justify-between text-[11px] text-neutral-400 px-1">
                    <span className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      Cocody Angré 8e Tranche
                    </span>
                    <span className="text-emerald-400 font-medium shrink-0">
                      Wave à réception
                    </span>
                  </div>

                  {/* Tactile Button */}
                  <div className="pt-1">
                    <button
                      onClick={() =>
                        choose(
                          "Une boutique avec commande par WhatsApp à Abidjan et paiement à la livraison.",
                        )
                      }
                      className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer"
                    >
                      <span>Créer une boutique WhatsApp</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </ScrollStackItem>

          {/* Card 4: Logistique par Quartier & Repères (Étape 04) */}
          <ScrollStackItem itemClassName="bg-[#0D0D12] border border-white/[0.12] text-white shadow-[0_30px_90px_rgba(0,0,0,0.95)] p-6 sm:p-10 lg:p-12 relative overflow-hidden">
            {/* Top chamfered light catch */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <div className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-purple-500/[0.08] blur-[100px]" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center h-full">
              <div className="lg:col-span-7 space-y-5 text-left">
                <h3 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                  Livraison par repères.
                  <span className="text-neutral-400 block mt-1 font-medium">
                    Même sans adresse postale.
                  </span>
                </h3>

                <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-xl">
                  Fixe un tarif par quartier. À la commande, ton client peut
                  ajouter un repère comme une pharmacie ou un carrefour pour
                  guider le livreur.
                </p>

                {/* 3 Apple-style Micro-Capsules */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
                    <div className="text-white text-xs font-semibold mb-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                      Repères Populaires
                    </div>
                    <p className="text-[12px] text-neutral-400 leading-snug">
                      Pharmacies, carrefours et ronds-points
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
                    <div className="text-white text-xs font-semibold mb-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                      Tarifs par Commune
                    </div>
                    <p className="text-[12px] text-neutral-400 leading-snug">
                      Calcul instantané Plateau, Cocody, Yopougon
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
                    <div className="text-white text-xs font-semibold mb-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                      Frais de livraison
                    </div>
                    <p className="text-[12px] text-neutral-400 leading-snug">
                      Transmission GPS directe au coursier
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Visual: Apple Maps Dark Mode Radar & Telemetry Card */}
              <div className="lg:col-span-5 w-full flex flex-col items-center justify-center">
                <div className="w-full max-w-sm rounded-3xl bg-[#121217]/95 border border-white/[0.12] backdrop-blur-2xl p-5 shadow-[0_25px_60px_rgba(0,0,0,0.85)] space-y-4 text-left relative overflow-hidden">
                  {/* Subtle Dark Vector Map Background */}
                  <div className="relative h-32 w-full rounded-2xl bg-[#09090D] border border-white/[0.08] overflow-hidden flex items-center justify-center">
                    {/* Road arteries */}
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          "linear-gradient(45deg, #334155 1px, transparent 1px), linear-gradient(-45deg, #334155 1px, transparent 1px)",
                        backgroundSize: "24px 24px",
                      }}
                    />

                    {/* Glowing Route path */}
                    <div className="absolute w-28 h-0.5 bg-gradient-to-r from-purple-500 to-emerald-400 rotate-12 shadow-[0_0_12px_rgba(168,85,247,0.8)]" />

                    {/* Radar Pulse */}
                    <div className="absolute w-16 h-16 rounded-full border border-purple-500/40 animate-ping" />

                    {/* Destination Pin */}
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="w-7 h-7 rounded-full bg-purple-600 border-2 border-white flex items-center justify-center shadow-lg shadow-purple-600/50">
                        <MapPin className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-[10px] font-bold text-white bg-black/80 px-2 py-0.5 rounded-md mt-1 border border-white/10">
                        Pharmacie Saint-Paul
                      </span>
                    </div>
                  </div>

                  {/* Telemetry info */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-400">Destination</span>
                      <span className="font-semibold text-white">
                        Cocody Angré (1 500 FCFA)
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs space-y-1">
                      <span className="text-[10px] text-neutral-400 uppercase font-semibold block">
                        Repère spécifique coursier
                      </span>
                      <p className="text-white text-xs font-medium">
                        « Carrefour Duncan, derrière la pharmacie, portail bleu
                        »
                      </p>
                    </div>
                  </div>

                  {/* Courier Live Status Pill */}
                  <div className="pt-1 flex items-center justify-between text-xs border-t border-white/[0.08]">
                    <div className="flex items-center gap-2 text-neutral-300">
                      <Clock className="w-3.5 h-3.5 text-purple-400" />
                      <span>
                        Arrivée estimée :{" "}
                        <strong className="text-white">18 min</strong>
                      </span>
                    </div>
                    <span className="text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full text-[11px]">
                      Coursier assigné
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollStackItem>
        </ScrollStack>
      </section>

      <AnimatedFooter />
    </div>
  );
}
