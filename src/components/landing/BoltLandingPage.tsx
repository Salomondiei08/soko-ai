"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Signature } from "./Signature";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Menu,
  Pause,
  Play,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { ShoppingDemo } from "./ShoppingDemo";
import "@fontsource/instrument-serif/latin-400.css";
import "./soko.css";

const shops = [
  [
    "Naya Studio",
    "Mode",
    "naya.webp",
    "Une boutique de robes en wax à Dakar, avec des photos en pleine page, paiement Wave et livraison aux Almadies.",
  ],
  [
    "Aya",
    "Beauté",
    "skincare_aya.jpg",
    "Des soins naturels au karité à Abidjan. Je veux un catalogue aux tons crème et des commandes par WhatsApp.",
  ],
  [
    "Dakar Club",
    "Sneakers",
    "sneaker_dakar.jpg",
    "Une sélection de sneakers à Dakar, avec un choix de pointures et le paiement à la livraison.",
  ],
  [
    "Mono",
    "High-tech",
    "prod_headphones.jpg",
    "Des casques et accessoires audio à Cotonou, avec des fiches techniques et le paiement par Mobile Money.",
  ],
  [
    "Atelier Baobab",
    "Maroquinerie",
    "prod_bag.jpg",
    "Une maison de maroquinerie à Abidjan, des sacs en cuir et un paiement par Wave.",
  ],
];

const looks = [
  [
    "naya.webp",
    "Blouse Éclat",
    "Blouse rouge à volants et boucles d’oreilles dorées",
  ],
  ["piece-2.webp", "Ensemble Sira", "Tailleur en lin crème"],
  ["piece-3.webp", "Top Nola", "Haut asymétrique en tissu imprimé"],
];

function Lookbook({ open }: { open: () => void }) {
  const [frame, setFrame] = useState({ index: 0, direction: 1 });
  const touch = useRef(0);
  const carousel = useRef<HTMLElement>(null);
  const visible = useInView(carousel, { amount: 0.35 });
  const [paused, setPaused] = useState(false);
  const move = (direction: number, manual = true) => {
    if (manual) setPaused(true);
    setFrame(({ index }) => ({
      index: (index + direction + looks.length) % looks.length,
      direction,
    }));
  };
  return (
    <section
      ref={carousel}
      data-paused={paused || !visible}
      className="lookbook"
      aria-label="Collection Naya Studio"
      aria-roledescription="carrousel"
      onTouchStart={(e) => {
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        const delta = touch.current - e.changedTouches[0].clientX;
        if (Math.abs(delta) > 55) move(Math.sign(delta));
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      {looks.map(([src, , alt], i) => (
        <div
          key={src}
          className="plate"
          data-active={i === frame.index}
          data-reverse={frame.direction < 0}
          aria-hidden={i !== frame.index}
        >
          <Image
            src={"/templates/" + src}
            fill
            priority={i === 0}
            sizes="(max-width: 760px) 100vw, 51vw"
            alt={alt}
          />
        </div>
      ))}
      <div className="look-caption">
        <div aria-live={paused ? "polite" : "off"} aria-atomic="true">
          <button onClick={open} aria-label="Utiliser le modèle Naya Studio">
            Naya Studio <ArrowUpRight size={21} />
          </button>
          <p key={frame.index}>{looks[frame.index][1]}</p>
        </div>
        <div className="look-arrows">
          <button
            className="play-look"
            aria-label={paused ? "Reprendre le défilé" : "Suspendre le défilé"}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button aria-label="Photo précédente" onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Photo suivante" onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="look-track" aria-hidden="true">
        {looks.map(([src], i) => (
          <span key={src} data-past={i < frame.index}>
            {i === frame.index && <i onAnimationEnd={() => move(1, false)} />}
          </span>
        ))}
      </div>
    </section>
  );
}

export function BoltLandingPage({
  studio,
}: {
  studio: "/studio" | "/studioreact";
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [menu, setMenu] = useState(false);
  const [prompt, setPrompt] = useState("");
  const promptHint = "Décris ta boutique en quelques mots.";
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (
      !location.hash &&
      document.activeElement === document.body &&
      matchMedia("(min-width: 761px) and (pointer:fine)").matches
    ) {
      input.current?.focus({ preventScroll: true });
    }
  }, []);
  const isExample = shops.some((shop) => shop[3] === prompt);
  function start(value?: string) {
    if (value !== undefined) {
      if (!isExample) setDraft(prompt);
      setPrompt(value);
    }
    input.current?.setCustomValidity("");
    input.current?.focus({ preventScroll: true });
    input.current?.form?.scrollIntoView({ block: "nearest" });
  }
  return (
    <div className="soko" id="hero">
      <header
        className="mast"
        onKeyDown={(e) => {
          if (e.key === "Escape") setMenu(false);
        }}
      >
        <Signature />
        <nav
          id="site-links"
          data-open={menu}
          aria-label="Navigation"
          onClick={() => setMenu(false)}
        >
          <a href="#showcase">Exemples</a>
          <a href="#solutions">Comment ça marche</a>
        </nav>
        <div className="utilities">
          <button
            aria-label="Changer de thème"
            onClick={() =>
              setTheme(resolvedTheme === "light" ? "dark" : "light")
            }
          >
            <Sun size={20} />
            <Moon size={20} />
          </button>
          <a href="/studio">
            Studio <ArrowUpRight size={18} />
          </a>
          <button
            className="mobile-links"
            aria-label="Menu"
            aria-expanded={menu}
            aria-controls="site-links"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>
      <main>
        <div className="cover">
          <div className="cover-copy">
            <div>
              <h1>
                <label htmlFor="prompt">
                  <span>
                    <b>
                      Décris ta boutique<em>.</em>
                    </b>
                  </span>
                </label>
              </h1>
              <p>
                Une phrase suffit. Soko crée ta vitrine avec ton catalogue, tes
                prix en FCFA et les commandes WhatsApp.
              </p>
              <form
                className="composer"
                action={studio}
                onSubmit={(e) => {
                  if (!prompt.trim()) {
                    e.preventDefault();
                    input.current?.setCustomValidity(promptHint);
                    input.current?.reportValidity();
                    input.current?.focus();
                  }
                }}
              >
                <textarea
                  id="prompt"
                  rows={3}
                  ref={input}
                  required
                  maxLength={2000}
                  name="prompt"
                  placeholder="Je vends des robes en wax à Dakar, avec livraison et paiement par Wave…"
                  value={prompt}
                  onChange={(e) => {
                    e.target.setCustomValidity("");
                    setPrompt(e.target.value);
                  }}
                  onInvalid={(e) =>
                    e.currentTarget.setCustomValidity(promptHint)
                  }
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

                <div className="prompt-actions">
                  {prompt && (
                    <button
                      type="button"
                      className="reset-brief"
                      onClick={() => start(isExample ? draft : "")}
                    >
                      {isExample && draft ? "Annuler" : "Effacer"}
                    </button>
                  )}
                  <button className="create">
                    Créer ma boutique <ArrowRight size={19} />
                  </button>
                </div>
              </form>
              <div
                className="prompt-examples"
                role="group"
                aria-label="Exemples de descriptions"
              >
                <span>Essayer</span>
                {shops.slice(0, 3).map(([, category, , brief]) => (
                  <button
                    type="button"
                    key={category}
                    aria-pressed={prompt === brief}
                    onClick={() => start(brief)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
            <a className="scroll-link" href="#showcase">
              <ArrowDown size={18} /> Explorer les boutiques
            </a>
          </div>
          <Lookbook open={() => start(shops[0][3])} />
        </div>
        <section id="showcase" className="collection">
          <h2>Choisis ton univers.</h2>
          <div className="collection-grid">
            {shops.map(([name, category, src, brief], i) => (
              <button key={name} onClick={() => start(brief)}>
                <span className="sample-photo">
                  <Image
                    src={"/templates/" + (i === 0 ? "piece-1.webp" : src)}
                    alt=""
                    fill
                    sizes="(max-width:760px) 70vw, 22vw"
                  />
                </span>
                <strong>
                  {name}
                  <ArrowUpRight size={20} />
                </strong>
                <span>{category}</span>
              </button>
            ))}
          </div>
        </section>
        <ShoppingDemo onStart={() => start(shops[0][3])} />
      </main>
      <footer className="colophon">
        <Signature />
        <nav aria-label="Pied de page">
          <a href="/studio">Studio guidé</a>
          <a href="/studioreact">Studio React</a>
          <a href="/studiohtml">Studio HTML</a>
        </nav>
        <button onClick={() => start()}>
          Créer ma boutique <ArrowUpRight size={18} />
        </button>
      </footer>
    </div>
  );
}
