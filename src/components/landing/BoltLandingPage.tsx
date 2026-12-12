"use client";

import { useMotionPreference } from "./useMotionPreference";
import { motion } from "motion/react";
import { ShopDiscovery, ShopPreview } from "./ShopDiscovery";
import { shops, shopForPrompt, wrap, distance } from "./shop-examples";
import { useEffect, useRef, useState } from "react";
import { CenterStage } from "./CenterStage";
import { Signature } from "./Signature";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  WandSparkles,
  ArrowRight,
  ArrowUpRight,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { ShoppingDemo } from "./ShoppingDemo";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./soko.css";

export function BoltLandingPage({
  studio,
}: {
  studio: "/studio" | "/studioreact";
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [menu, setMenu] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [turn, setTurn] = useState(0);
  function updatePrompt(next: string, fromExample = false) {
    const match = shopForPrompt(next);
    if (match !== -1 && (fromExample || match !== shopForPrompt(prompt))) {
      setTurn((t) => t + distance(match - t));
    }
    setPrompt(next);
  }
  const promptHint = "Décris ta boutique en quelques mots.";
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const expanded = useRef<HTMLTextAreaElement>(null);
  const [source, setSource] = useState<HTMLElement | null>(null);
  function focusStudio(element: HTMLElement) {
    setMenu(false);
    setSource(element);
  }
  useEffect(() => {
    if (
      !location.hash &&
      document.activeElement === document.body &&
      matchMedia("(min-width: 761px) and (pointer:fine)").matches
    ) {
      input.current?.focus({ preventScroll: true });
    }
  }, []);
  const [preview, setPreview] = useState<{
    index: number;
    source: HTMLElement;
  } | null>(null);
  const reduced = useMotionPreference();
  const isExample = shops.some((shop) => shop.brief === prompt);
  function explore(index: number, source: HTMLElement) {
    setPreview({ index, source });
  }
  function start(value?: string) {
    if (value !== undefined) {
      if (!isExample) setDraft(prompt);
      updatePrompt(value, true);
    }
    const field = expanded.current ?? input.current;
    field?.setCustomValidity("");
    field?.focus({ preventScroll: true });
    if (!expanded.current)
      field?.form?.scrollIntoView({
        block: "center",
        behavior: reduced ? "auto" : "smooth",
      });
  }
  function composer(focused: boolean) {
    return (
      <>
        <form
          className="composer"
          action={studio}
          onSubmit={(e) => {
            if (!prompt.trim()) {
              e.preventDefault();
              const field = focused ? expanded.current : input.current;
              field?.setCustomValidity(promptHint);
              field?.reportValidity();
              field?.focus();
            }
          }}
        >
          <div className="prompt-input">
            {!prompt && (
              <span className="prompt-hint" aria-hidden="true" key={turn}>
                {shops[wrap(turn)].hint}
              </span>
            )}
            <textarea
              id={focused ? "center-prompt" : "prompt"}
              rows={focused ? 4 : 3}
              ref={focused ? expanded : input}
              onClick={
                focused ? undefined : (e) => focusStudio(e.currentTarget)
              }
              required
              maxLength={2000}
              name="prompt"
              placeholder={shops[wrap(turn)].hint}
              value={prompt}
              onChange={(e) => {
                e.target.setCustomValidity("");
                updatePrompt(e.target.value);
              }}
              onInvalid={(e) => e.currentTarget.setCustomValidity(promptHint)}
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
          </div>
          <div className="prompt-actions">
            {!prompt && (
              <button
                className="use-idea"
                type="button"
                onClick={() => start(shops[wrap(turn)].brief)}
                aria-label="Essayer cet exemple"
              >
                <WandSparkles size={17} /> <span>Essayer l’exemple</span>
              </button>
            )}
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
        {focused && (
          <div
            className="prompt-examples"
            role="group"
            aria-label="Exemples de descriptions"
          >
            {shops.map(({ category, brief, campaign }) => (
              <button
                type="button"
                key={category}
                aria-pressed={prompt === brief}
                onClick={() => start(brief)}
              >
                <span className="example-cover">
                  <Image src={campaign} alt="" fill sizes="135px" />
                </span>
                {category}
              </button>
            ))}
          </div>
        )}
      </>
    );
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
          <button
            className="studio-trigger"
            aria-haspopup="dialog"
            onClick={(e) => focusStudio(e.currentTarget)}
          >
            <span>Studio</span>
            <span className="studio-arrow">
              <ArrowUpRight size={17} />
              <ArrowUpRight size={17} />
            </span>
          </button>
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
            <h1>
              <label htmlFor="prompt">
                <span>
                  <b>
                    Décris ta <i>boutique.</i>
                  </b>
                </span>
              </label>
            </h1>
            {composer(false)}
            <p>
              Soko crée ton catalogue en FCFA et prépare tes commandes WhatsApp.
            </p>
          </div>
          <ShopDiscovery
            turn={turn}
            setTurn={setTurn}
            editing={!!prompt.trim()}
            open={explore}
            inspecting={!!preview || !!source}
          />
        </div>
        <section id="showcase" className="collection">
          <h2>Choisis ton univers.</h2>
          <div className="collection-grid">
            {shops.map(({ name, category, cover }, i) => (
              <motion.button
                key={name}
                onClick={(event) => explore(i, event.currentTarget)}
                initial={false}
                whileInView={{
                  opacity: 1,
                  transform: "translateY(0) rotate(0deg)",
                }}
                viewport={{ once: true, amount: 0.1 }}
                style={
                  reduced
                    ? {}
                    : {
                        opacity: 0,
                        transform:
                          "translateY(44px) rotate(" + (i - 2) * 2 + "deg)",
                      }
                }
                transition={{
                  duration: 0.6,
                  delay: i * 0.065,
                  ease: [0.23, 1, 0.32, 1],
                }}
              >
                <span className="sample-photo">
                  <Image
                    src={i === 0 ? "/templates/piece-1.webp" : cover}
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
              </motion.button>
            ))}
          </div>
        </section>
        <ShoppingDemo onStart={() => start(shops[0].brief)} />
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
      {source && (
        <CenterStage
          kind="prompt"
          source={source}
          titleId="focus-title"
          close={() => setSource(null)}
        >
          <div className="focus-sheet">
            <div className="editor-photo" key={wrap(turn)}>
              <Image
                src={shops[wrap(turn)].campaign}
                alt=""
                fill
                sizes="870px"
              />
            </div>
            <h2 id="focus-title">
              <label htmlFor="center-prompt">
                Décris ta <i>boutique.</i>
              </label>
            </h2>
            {composer(true)}
            <a
              href={
                prompt.trim()
                  ? "/studio?prompt=" + encodeURIComponent(prompt.trim())
                  : "/studio"
              }
              className="guided-studio"
            >
              Studio guidé <ArrowUpRight size={16} />
            </a>
          </div>
        </CenterStage>
      )}
      {preview && (
        <ShopPreview
          shop={shops[preview.index]}
          source={preview.source}
          close={() => setPreview(null)}
          onApply={() => start(shops[preview.index].brief)}
        />
      )}
    </div>
  );
}
