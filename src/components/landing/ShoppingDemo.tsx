"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  ArrowLeft,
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
  const [step, setStep] = useState(0);
  const [index, setIndex] = useState(0);
  const [district, setDistrict] = useState(1);
  const [payment, setPayment] = useState(methods[0]);
  const [copy, setCopy] = useState<"idle" | "done" | "manual">("idle");
  const product = WAX_PRODUCTS[index];
  const zone = districts[district];
  const total = price(product.price + zone.fee);
  const message = `Bonjour Naya Studio, je souhaite commander cet article.\n\n${product.name} · ${price(product.price)}\nLivraison à Dakar (${zone.name}) · ${price(zone.fee)}\nPaiement · ${payment}\nTotal · ${total}\n\nPouvez-vous confirmer la disponibilité ?`;
  const go = (next: number) => {
    setCopy("idle");
    setStep(next);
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
  const change = (delta: number) =>
    setIndex((i) => (i + delta + WAX_PRODUCTS.length) % WAX_PRODUCTS.length);
  return (
    <section
      className={styles.section}
      id="solutions"
      aria-labelledby="demo-title"
    >
      <div className={styles.story}>
        <h2 id="demo-title">
          De la vitrine <br />à la commande.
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
              {step === i && <p>{description}</p>}
            </div>
          ))}
        </div>
        <button className={styles.start} onClick={onStart}>
          Créer ma boutique <ArrowRight size={18} />
        </button>
      </div>
      <div
        ref={example}
        id="example-store"
        className={styles.example}
        role="group"
        aria-label="Démonstration de la boutique Naya Studio"
      >
        {step === 0 ? (
          <>
            <div className={styles.photo}>
              <Image
                key={product.id}
                src={index === 0 ? "/templates/naya.webp" : product.image}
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
                <button onClick={() => change(1)} aria-label="Article suivant">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
            <div className={styles.details} aria-live="polite">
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
              <Image width={64} height={80} src={product.image} alt="" />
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
                <p>{message}</p>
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
      <button className={styles.mobileStart} onClick={onStart}>
        Créer ma boutique <ArrowRight size={18} />
      </button>
    </section>
  );
}
