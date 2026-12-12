"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Shuffle,
  Menu,
  X,
} from "lucide-react";
import { Brand, ThemeSwitch } from "./Brand";
import "./builder.css";

const examples = [
  {
    name: "Naya Studio",
    sector: "Mode",
    photo: "fashion_naya.jpg",
    collection: "Collection Éclat",
    prompt:
      "Je vends des robes en wax et des ensembles sur mesure à Abidjan. Je veux présenter chaque coupe et prendre les commandes sur WhatsApp.",
  },
  {
    name: "Aya Botanique",
    sector: "Beauté",
    photo: "skincare_aya.jpg",
    collection: "Le rituel de soin",
    prompt:
      "Je propose des soins au karité et des huiles de baobab à Dakar. Je veux une boutique épurée avec des conseils pour chaque type de peau.",
  },
  {
    name: "Dakar Drop",
    sector: "Sneakers",
    photo: "sneaker_dakar.jpg",
    collection: "Nouvelle série",
    prompt:
      "Je vends des sneakers en édition limitée à Dakar. Mes clients doivent pouvoir choisir leur pointure et payer avec Wave.",
  },
  {
    name: "Atelier Baobab",
    sector: "Maroquinerie",
    photo: "leather_baobab.jpg",
    collection: "Les essentiels",
    prompt:
      "Je crée des sacs en cuir à Cotonou. Je veux présenter les finitions, les couleurs et les délais de fabrication.",
  },
];

export function ShopBuilder({ studio }: { studio: string }) {
  const [text, setText] = useState("");
  const [menu, setMenu] = useState(false);
  const [index, setIndex] = useState(0);
  const sample = examples[index];
  const field = useRef<HTMLTextAreaElement>(null);
  function selectExample(i: number) {
    setIndex(i);
    if (!text.trim() || examples.some((example) => example.prompt === text))
      setText(examples[i].prompt);
  }
  function choose(prompt: string) {
    setText(prompt);
    field.current?.focus({ preventScroll: true });
    field.current?.scrollIntoView({ block: "center" });
  }
  return (
    <div className="builder">
      <header className="site-bar">
        <Brand />
        <nav data-open={menu} onClick={() => setMenu(false)}>
          <a href="#exemples">Exemples</a>
          <a href="#guide">Comment ça marche</a>
        </nav>
        <div className="actions">
          <ThemeSwitch />
          <a className="studio-link" href={studio}>
            Ouvrir le studio <ArrowUpRight size={17} />
          </a>
          <button
            className="toggle"
            aria-expanded={menu}
            aria-label="Menu"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <div className="spread" id="creer">
          <section className="composer">
            <h1>
              Votre boutique,
              <br /> <em>à votre image.</em>
            </h1>
            <p>
              Décrivez vos produits. Soko crée votre catalogue, prêt à
              personnaliser et à partager sur WhatsApp.
            </p>
            <form
              action={studio}
              onSubmit={(e) => {
                if (!text.trim()) {
                  e.preventDefault();
                  field.current?.focus();
                }
              }}
            >
              <textarea
                name="prompt"
                ref={field}
                required
                maxLength={1600}
                aria-label="Décrivez votre boutique"
                placeholder={sample.prompt.split(". ")[0] + "…"}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <div>
                <button
                  type="button"
                  className="inspire"
                  onClick={() => {
                    const next = (index + 1) % examples.length;
                    setIndex(next);
                    choose(examples[next].prompt);
                  }}
                >
                  <Shuffle size={16} />
                  Inspirez-moi
                </button>
                <button className="create" type="submit">
                  Créer <ArrowRight size={18} />
                </button>
              </div>
            </form>
            <div className="genres">
              {examples.map((item, i) => (
                <button
                  key={item.name}
                  aria-pressed={index === i}
                  onClick={() => selectExample(i)}
                >
                  {item.sector}
                </button>
              ))}
            </div>
          </section>
          <section
            id="exemples"
            className="showcase"
            aria-label="Exemples de boutiques"
          >
            <div className="campaign">
              <Image
                key={sample.photo}
                src={`/templates/${sample.photo}`}
                alt={sample.sector}
                fill
                preload
                sizes="(max-width: 850px) 100vw, 46vw"
              />
              <div aria-live="polite" className="caption">
                <span>{sample.collection}</span>
                <h2>{sample.name}</h2>
                <button onClick={() => choose(sample.prompt)}>
                  Utiliser cet exemple <ArrowUpRight size={16} />
                </button>
              </div>
              <div className="browse">
                <button
                  aria-label="Exemple précédent"
                  onClick={() =>
                    setIndex((index + examples.length - 1) % examples.length)
                  }
                >
                  <ArrowLeft size={19} />
                </button>
                <button
                  aria-label="Exemple suivant"
                  onClick={() => setIndex((index + 1) % examples.length)}
                >
                  <ArrowRight size={19} />
                </button>
              </div>
            </div>
          </section>
        </div>
        <section id="guide" className="collection">
          <h2>Comment ça marche ?</h2>
          <ol>
            <li>
              <h3>Décrivez votre activité</h3>Indiquez vos produits, votre ville
              et les clients que vous souhaitez toucher.
            </li>
            <li>
              <h3>Précisez vos préférences</h3>Choisissez un style, vos moyens
              de paiement et vos zones de livraison.
            </li>
            <li>
              <h3>Vérifiez avant de publier</h3>Relisez les fiches produits, les
              prix et vos coordonnées dans l’aperçu.
            </li>
          </ol>
          <a href="#creer">
            Créer ma boutique <ArrowRight size={21} />
          </a>
        </section>
      </main>
      <footer className="site-bar">
        <Brand />
        <a href="/studio">Studio guidé</a>
        <a href="/studioreact">Studio React</a>
        <a href="/studiohtml">Studio HTML</a>
      </footer>
    </div>
  );
}
