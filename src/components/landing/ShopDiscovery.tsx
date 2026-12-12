"use client";

import { useMotionPreference } from "./useMotionPreference";
import {
  type Dispatch,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { CenterStage } from "./CenterStage";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
  Plus,
} from "lucide-react";
import { useInView } from "motion/react";
import { shops, wrap, distance, type ExampleShop } from "./shop-examples";
import styles from "./ShopDiscovery.module.css";

type OpenPreview = (index: number, source: HTMLElement) => void;

/** Keep the campaign, example prompt and product preview on the same shop. */
export function ShopDiscovery({
  turn,
  setTurn,
  editing,
  open,
  inspecting,
}: {
  turn: number;
  setTurn: Dispatch<SetStateAction<number>>;
  editing: boolean;
  open: OpenPreview;
  inspecting: boolean;
}) {
  const stage = useRef<HTMLElement>(null);
  const visible = useInView(stage, { amount: 0.28 });
  const reduced = useMotionPreference();
  const [playback, setPlayback] = useState<"auto" | "play" | "pause">("auto");
  const paused = playback === "pause" || (editing && playback === "auto");
  const [hovering, setHovering] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set());
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const current = wrap(turn);
  const shop = shops[current];
  const featured = shop.products[0];
  const playing =
    !paused &&
    !hovering &&
    !inspecting &&
    visible &&
    !hidden &&
    !reduced &&
    loaded.has(current);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  function move(by: number) {
    setPlayback("pause");
    setTurn((t) => t + by);
  }

  return (
    <section
      className={styles.stage}
      ref={stage}
      aria-label="Boutiques à découvrir"
      aria-roledescription="carrousel"
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const by = e.key === "ArrowRight" ? 1 : -1;
        move(by);
        if ((e.target as HTMLElement).hasAttribute("data-shop")) {
          stage.current
            ?.querySelector<HTMLButtonElement>(
              '[data-shop="' + wrap(current + by) + '"]',
            )
            ?.focus({ preventScroll: true });
        }
      }}
      onPointerDown={(e) => {
        if (
          !e.isPrimary ||
          e.button !== 0 ||
          (e.target as HTMLElement).closest("button")
        )
          return;
        e.currentTarget.setPointerCapture(e.pointerId);
        pointer.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
      }}
      onPointerCancel={() => {
        pointer.current = null;
      }}
      onPointerUp={(e) => {
        const p = pointer.current;
        pointer.current = null;
        if (!p || p.id !== e.pointerId) return;
        const dx = p.x - e.clientX;
        if (Math.abs(dx) > Math.max(40, Math.abs(e.clientY - p.y)))
          move(Math.sign(dx));
      }}
    >
      <div className={styles.scenes} aria-hidden="true">
        {shops.map(({ campaign }, i) => (
          <div
            key={campaign}
            className={styles.scene}
            data-active={i === current}
            data-fashion={i === 0}
          >
            <Image
              src={campaign}
              alt=""
              fill
              draggable={false}
              unoptimized
              style={{ animationPlayState: playing ? "running" : "paused" }}
              loading="eager"
              fetchPriority={i === 0 ? "high" : "low"}
              onLoad={() => setLoaded((prev) => new Set(prev).add(i))}
              onError={() => setLoaded((prev) => new Set(prev).add(i))}
            />
          </div>
        ))}
      </div>
      <button
        className={styles.spot}
        aria-label={"Voir les produits de " + shop.name}
        onClick={(e) => open(current, e.currentTarget)}
        onFocus={() => setHovering(true)}
        onBlur={() => setHovering(false)}
        onPointerEnter={() => setHovering(true)}
        onPointerLeave={() => setHovering(false)}
      >
        <Plus size={22} />
        <span className={styles.peek}>
          <Image src={featured.image} width={48} height={58} alt="" />
          <span>
            <strong>{featured.name}</strong>
            {featured.price.toLocaleString("fr-FR")} FCFA
          </span>
          <ArrowUpRight size={17} />
        </span>
      </button>
      <div
        className={styles.dock}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) setPlayback("pause");
        }}
      >
        <button
          className={styles.caption}
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
          onClick={(e) => open(current, e.currentTarget)}
          aria-label={"Découvrir " + shop.name}
        >
          <span key={shop.name} aria-live={playing ? "off" : "polite"}>
            <strong>
              {shop.name} <ArrowUpRight size={20} />
            </strong>
            <span>
              {shop.category} · {shop.city}
            </span>
          </span>
        </button>
        <div
          className={styles.strip}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setHovering(true);
          }}
          onPointerLeave={() => setHovering(false)}
          role="group"
          aria-label="Choisir une boutique"
        >
          {shops.map((item, i) => (
            <button
              type="button"
              key={item.name}
              aria-label={"Afficher " + item.name}
              aria-pressed={current === i}
              data-shop={i}
              onClick={(e) => {
                if (i === current) open(i, e.currentTarget);
                else move(distance(i - current));
              }}
            >
              <Image
                src={item.campaign}
                fill
                sizes="100px"
                alt=""
                draggable={false}
              />
              <span>{item.category}</span>
            </button>
          ))}
        </div>
        <div className={styles.controls}>
          {!reduced && (
            <button
              type="button"
              aria-label={
                paused ? "Reprendre le défilé" : "Suspendre le défilé"
              }
              onClick={() => setPlayback(paused ? "play" : "pause")}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          <button aria-label="Boutique précédente" onClick={() => move(-1)}>
            <ArrowLeft size={20} />
          </button>
          <button aria-label="Boutique suivante" onClick={() => move(1)}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
      {!reduced && (
        <div aria-hidden="true" className={styles.meter}>
          <i
            key={turn}
            style={{ animationPlayState: playing ? "running" : "paused" }}
            onAnimationEnd={() => setTurn((t) => t + 1)}
          />
        </div>
      )}
    </section>
  );
}

export function ShopPreview({
  shop,
  source,
  close,
  onApply,
}: {
  shop: ExampleShop;
  source: HTMLElement;
  close: () => void;
  onApply: () => void;
}) {
  const [selected, setSelected] = useState(0);
  const piece = shop.products[selected];
  return (
    <CenterStage
      titleId="sample-title"
      source={source}
      kind="shop"
      close={(apply) => {
        close();
        if (apply) onApply();
      }}
    >
      <div className={styles.spread}>
        <div className={styles.photo}>
          {shop.products.map((product, index) => (
            <Image
              key={product.image}
              fill
              loading="eager"
              sizes="(max-width:760px) 96vw, 42vw"
              src={index === 0 ? shop.cover : product.image}
              alt={product.name}
              aria-hidden={selected !== index}
              data-shown={index === selected}
            />
          ))}
        </div>
        <div className={styles.details}>
          <span>
            {shop.category} · {shop.city}
          </span>
          <h2 id="sample-title">{shop.name}</h2>
          <div className={styles.pieces}>
            {shop.products.map((item, i) => (
              <button
                key={item.name}
                onClick={() => setSelected(i)}
                aria-label={item.name}
                aria-pressed={selected === i}
              >
                <Image fill sizes="85px" alt="" src={item.image} />
              </button>
            ))}
          </div>
          <p aria-live="polite">
            {piece.name}{" "}
            <strong>{piece.price.toLocaleString("fr-FR")} FCFA</strong>
          </p>
          <blockquote>« {shop.brief} »</blockquote>
          <button className="create" data-apply-shop>
            Utiliser cet exemple <ArrowRight size={19} />
          </button>
        </div>
      </div>
    </CenterStage>
  );
}
