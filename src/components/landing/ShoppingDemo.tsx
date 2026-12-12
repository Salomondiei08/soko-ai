"use client";

import { useMotionPreference } from "./useMotionPreference";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  AnimatePresence,
} from "motion/react";
import {
  ArrowLeft,
  Pause,
  Play,
  RotateCcw,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
} from "lucide-react";
import { WAX_PRODUCTS } from "@/lib/fashion-sample";
import { paymentLabels } from "@/lib/payment-labels";
import styles from "./ShoppingDemo.module.css";

const steps = [
  [
    "Le catalogue",
    "Présente tes pièces avec leurs photos, leurs prix et les détails de chaque coupe.",
  ],
  [
    "La livraison et le paiement",
    "Définis tes tarifs par quartier. Le client voit le total et choisit entre Wave, Orange Money et le paiement à la livraison.",
  ],
  [
    "La commande WhatsApp",
    "Retrouve le produit, le quartier et le montant dans un seul message. Il reste à confirmer la commande avec ton client.",
  ],
];
const districts = [
  { name: "Plateau", fee: 1000 },
  { name: "Almadies", fee: 1500 },
  { name: "Yoff", fee: 2000 },
];
const methods = [
  paymentLabels.wave,
  paymentLabels.orange_money,
  paymentLabels.cod,
];
const price = (amount: number) => amount.toLocaleString("fr-FR") + " FCFA";

export function ShoppingDemo({ onStart }: { onStart: () => void }) {
  const example = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { amount: 0.38 });
  const reduced = useMotionPreference();
  const [mode, setMode] = useState<"playing" | "paused" | "manual" | "ended">(
    "playing",
  );
  const [take, setTake] = useState(0);
  const [visible, setVisible] = useState(true);
  const [step, setStep] = useState(0);
  const [index, setIndex] = useState(0);
  const [district, setDistrict] = useState(1);
  const [payment, setPayment] = useState(methods[0]);
  const [copy, setCopy] = useState<"idle" | "done" | "manual">("idle");
  const playing = !reduced && mode === "playing";
  const running = playing && inView && visible;
  const timed = !reduced && (playing || mode === "paused");
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  const stop = () => setMode("manual");
  const photo = useRef<HTMLDivElement>(null);
  const thumbnail = useRef<HTMLImageElement>(null);
  const origin = useRef<DOMRect | undefined>(undefined);
  const navigate = (next: number) => {
    // Measure the crop before React replaces the product with the order.
    origin.current =
      !reduced && next === 1
        ? photo.current?.getBoundingClientRect()
        : undefined;
    setStep(next);
  };
  useLayoutEffect(() => {
    const from = origin.current;
    const target = thumbnail.current;
    if (!from || !target || step !== 1 || reduced) return;
    const to = target.getBoundingClientRect();
    // Resize the crop itself to keep the model's proportions intact.
    const animation = target.animate(
      [
        {
          width: from.width + "px",
          height: from.height + "px",
          transform: `translate(${from.left - to.left}px,${from.top - to.top}px)`,
          borderRadius: "12px",
        },
        {
          width: to.width + "px",
          height: to.height + "px",
          transform: "translate(0,0)",
          borderRadius: "4px",
        },
      ],
      { duration: 960, easing: "cubic-bezier(.55,.03,.22,1)" },
    );
    return () => animation.cancel();
  }, [step, reduced]);
  const advance = () => {
    if (!running) return;
    if (step === 2) {
      setMode("ended");
      return;
    }
    navigate(step + 1);
  };
  const toggle = () => {
    if (playing) return setMode("paused");
    if (mode !== "paused") {
      setIndex(0);
      setStep(0);
      setCopy("idle");
      setTake((t) => t + 1);
    }
    setMode("playing");
  };
  const product = WAX_PRODUCTS[index];
  const zone = districts[district];
  const total = price(product.price + zone.fee);
  const message = `Bonjour Naya Studio, je souhaite commander cet article.\n\n${product.name} · ${price(product.price)}\nLivraison à Dakar (${zone.name}) · ${price(zone.fee)}\nPaiement · ${payment}\nTotal · ${total}\n\nPouvez-vous confirmer la disponibilité ?`;
  const go = (next: number) => {
    stop();
    setCopy("idle");
    navigate(next);
    if (matchMedia("(max-width: 800px)").matches) {
      requestAnimationFrame(() => {
        example.current?.scrollIntoView({
          block: "start",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      });
    }
  };
  const change = (delta: number) => {
    stop();
    setIndex((i) => (i + delta + WAX_PRODUCTS.length) % WAX_PRODUCTS.length);
  };
  const imageSrc = index === 0 ? "/templates/naya.webp" : product.image;
  const label = playing ? "Pause" : mode === "paused" ? "Reprendre" : "Rejouer";
  const opening = started && timed && step === 0;
  return (
    <motion.section
      onViewportEnter={() => setStarted(true)}
      viewport={{ once: true, amount: 0.12 }}
      data-started={started}
      data-running={running}
      className={styles.section}
      id="solutions"
      aria-labelledby="demo-title"
    >
      <div className={styles.story}>
        <h2 id="demo-title" aria-label="De la vitrine à la commande.">
          <span>
            <span>De la vitrine </span>
          </span>
          <span>
            <span>à la commande.</span>
          </span>
        </h2>
        <div className={styles.steps}>
          {steps.map(([title, description], i) => (
            <div key={title} className={styles.step}>
              <button
                aria-pressed={step === i}
                aria-controls="example-store"
                onClick={() => go(i)}
              >
                <span>0{i + 1}</span>
                {title}
                <ArrowRight size={19} aria-hidden />
              </button>
              <AnimatePresence initial={false}>
                {step === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      duration: reduced ? 0 : 0.42,
                      ease: [0.22, 0.68, 0.1, 1],
                    }}
                    style={{ overflow: "hidden" }}
                  >
                    <p>{description}</p>
                  </motion.div>
                )}
              </AnimatePresence>
              {step === i && timed && (
                <div
                  key={take}
                  aria-hidden
                  className={styles.progress}
                  style={{
                    animationDuration:
                      i === 0 ? "6.4s" : i === 1 ? "4.6s" : "5.6s",
                  }}
                  onAnimationEnd={advance}
                />
              )}
            </div>
          ))}
        </div>
        <button className={styles.start} onClick={onStart}>
          Créer ma boutique <ArrowRight size={18} />
        </button>
      </div>
      <div
        ref={stage}
        className={styles.stage}
        data-step={step}
        data-paused={mode === "paused"}
      >
        {opening && (
          <div key={take} className={styles.fan} aria-hidden>
            {[1, 2, 3, 0].map((n) => (
              <div key={n}>
                <Image
                  src={n === 0 ? "/templates/naya.webp" : WAX_PRODUCTS[n].image}
                  alt=""
                  fill
                  sizes="(max-width:800px) 55vw, 320px"
                />
              </div>
            ))}
          </div>
        )}
        <div
          ref={example}
          data-opening={opening}
          onPointerDown={stop}
          onFocusCapture={stop}
          id="example-store"
          className={styles.example}
          role="group"
          aria-label="Démonstration de la boutique Naya Studio"
        >
          {step === 0 ? (
            <>
              <div ref={photo} className={styles.photo}>
                <Image
                  key={product.id}
                  src={imageSrc}
                  alt={product.description}
                  fill
                  sizes="(max-width: 800px) 94vw, 48vw"
                />
                <div className={styles.masthead}>NAYA STUDIO</div>
                <div className={styles.controls}>
                  <button
                    onClick={() => change(-1)}
                    aria-label="Article précédent"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() => change(1)}
                    aria-label="Article suivant"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
              <div key={index} className={styles.details} aria-live="polite">
                <div>
                  <strong>{product.name}</strong>
                  <p>{product.description}</p>
                </div>
                <span>{price(product.price)}</span>
              </div>
            </>
          ) : (
            <>
              <div className={styles.brand}>
                <button
                  onClick={() => go(step - 1)}
                  aria-label="Étape précédente"
                >
                  <ArrowLeft size={20} />
                </button>
                NAYA STUDIO
              </div>
              <div className={styles.order}>
                <div className={styles.thumbnail}>
                  <Image
                    ref={thumbnail}
                    fill
                    sizes="(max-width: 800px) 94vw, 48vw"
                    src={imageSrc}
                    alt=""
                  />
                </div>
                <div>
                  <strong>{product.name}</strong>
                  <p>{price(product.price)}</p>
                </div>
              </div>
              {step === 1 ? (
                <div className={styles.checkout}>
                  <label>
                    Livraison à Dakar
                    <select
                      value={district}
                      onChange={(e) => setDistrict(Number(e.target.value))}
                    >
                      {districts.map((item, i) => (
                        <option value={i} key={item.name}>
                          {item.name} · {price(item.fee)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={17} aria-hidden />
                  </label>
                  <fieldset>
                    <legend>Mode de paiement</legend>
                    {methods.map((method) => (
                      <label key={method}>
                        <input
                          type="radio"
                          name="demo-payment"
                          checked={payment === method}
                          onChange={() => setPayment(method)}
                        />
                        {method}
                      </label>
                    ))}
                  </fieldset>
                  <div className={styles.total} aria-live="polite">
                    Total <strong>{total}</strong>
                  </div>
                </div>
              ) : (
                <div className={styles.summary}>
                  <strong>Message WhatsApp</strong>
                  <div className={styles.bubble}>
                    <p>{message}</p>
                    <svg
                      viewBox="0 0 28 16"
                      width="26"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      aria-hidden
                    >
                      <path d="M1 8l5 5L18 1" />
                      <path d="M10 8l5 5L27 1" />
                    </svg>
                  </div>
                  <small role="status">
                    {copy === "manual"
                      ? "Sélectionne le texte pour le copier."
                      : "Exemple de commande. Aucun message ne sera envoyé."}
                  </small>
                </div>
              )}
            </>
          )}
          <button
            className={styles.action}
            onClick={async () => {
              if (step < 2) return go(step + 1);
              try {
                await navigator.clipboard.writeText(message);
                setCopy("done");
              } catch {
                setCopy("manual");
              }
            }}
          >
            {step === 0
              ? "Choisir cet article"
              : step === 1
                ? "Préparer la commande"
                : copy === "done"
                  ? "Message copié"
                  : "Copier le message"}
            {step < 2 ? (
              <ArrowRight size={18} />
            ) : copy === "done" ? (
              <Check size={18} />
            ) : (
              <Copy size={18} />
            )}
          </button>
        </div>
        {!reduced && (
          <button
            className={styles.playback}
            onClick={toggle}
            aria-label={
              playing
                ? "Mettre la démonstration en pause"
                : label + " la démonstration"
            }
          >
            {playing ? (
              <Pause size={15} />
            ) : mode === "paused" ? (
              <Play size={15} />
            ) : (
              <RotateCcw size={15} />
            )}{" "}
            {label}
          </button>
        )}
      </div>
      <button className={styles.mobileStart} onClick={onStart}>
        Créer ma boutique <ArrowRight size={18} />
      </button>
    </motion.section>
  );
}
