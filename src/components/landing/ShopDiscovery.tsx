"use client";

import { useMotionPreference } from "./useMotionPreference";
import {
  type Dispatch,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import { CenterStage } from "./CenterStage";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { shops, wrap, distance, type ExampleShop } from "./shop-examples";
import styles from "./ShopDiscovery.module.css";

const count = shops.length;
const settle = { duration: 0.5, bounce: 0.2 };
type OpenPreview = (index: number, source: HTMLElement) => void;

const wideScreen = "(min-width: 761px)";
function listenToWidth(update: () => void) {
  const media = matchMedia(wideScreen);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function ShopCover({
  wide,
  position,
  index,
  current,
  pick,
}: {
  wide: boolean;
  position: MotionValue<number>;
  index: number;
  current: number;
  pick: OpenPreview;
}) {
  const shop = shops[index];
  const offset = useTransform(position, (value) =>
    distance(index - value - (wide ? 0.5 : 0)),
  );
  // The outer covers turn behind the stack before crossing from one side to the other.
  const transform = useTransform(offset, (value) => {
    const depth = Math.abs(value);
    if (wide) {
      // A cover recedes beyond the edge before changing sides, leaving the field clear.
      const side = Math.sign(value) || 1;
      const away = Math.max(0, 0.5 - depth);
      const back = Math.max(0, depth - 0.5);
      const shift = side * (back * 45 + away * 160);
      const angle = side * (8 + back * 9 - away * 20);
      return `translate3d(calc(${side * 38}vw + ${shift}%), ${back * 7}%, 0) rotate(${angle}deg) scale(${1 - back * 0.15})`;
    }
    // Give the two moving covers room to pass as their stacking order swaps.
    const passing = depth < 1 ? Math.sin(Math.PI * depth) : 0;
    const x =
      Math.min(depth, 1) * 39 + passing * 25 + Math.max(depth - 1, 0) * 10;
    const turn = Math.sign(value);
    return `translate3d(${turn * x}%, ${depth * 5 - passing * 4}%, 0) rotate(${turn * Math.min(depth, 1.65) * 12}deg) rotateY(${-turn * passing * 15}deg) scale(${1 - 0.14 * depth - passing * 0.05})`;
  });
  const zIndex = useTransform(offset, (v) =>
    Math.round(100 - 30 * Math.abs(v)),
  );
  const opacity = useTransform(offset, (v) => {
    const d = Math.abs(v);
    return wide
      ? Math.min(1, d * 3, Math.max(0, 2.5 - d))
      : Math.max(0, Math.min(1, (2 - d) / 0.6));
  });
  const shade = useTransform(
    offset,
    (v) => Math.min(1, Math.max(0, Math.abs(v) - (wide ? 0.5 : 0))) * 0.22,
  );
  const slot = distance(index - current);
  const front = slot === 0 || (wide && slot === 1);
  return (
    <motion.div
      className={styles.slot}
      style={{ transform, zIndex, opacity }}
      data-place={slot}
    >
      <button
        type="button"
        className={styles.cover}
        data-current={front}
        data-shop={index}
        aria-label={(front ? "Découvrir " : "Afficher ") + shop.name}
        aria-hidden={wide ? !front : Math.abs(slot) > 1}
        tabIndex={front ? 0 : -1}
        onClick={(event) => pick(index, event.currentTarget)}
      >
        <Image
          src={shop.cover}
          alt=""
          draggable={false}
          fill
          priority={index === 0}
          loading={index === count - 1 || index === 1 ? "eager" : undefined}
          sizes="(max-width:760px) 60vw, 19vw"
        />
        <motion.span className={styles.shade} style={{ opacity: shade }} />
        <span className={styles.print}>
          <span>
            {shop.category} · {shop.city}
          </span>
          <strong>{shop.name}</strong>
          <span className={styles.discover}>
            Découvrir <ArrowUpRight size={18} />
          </span>
        </span>
      </button>
    </motion.div>
  );
}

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
  const wide = useSyncExternalStore(
    listenToWidth,
    () => matchMedia(wideScreen).matches,
    () => true,
  );
  const visible = useInView(stage, { amount: 0.28 });
  const reduced = useMotionPreference();

  const [playback, setPlayback] = useState<"auto" | "play" | "pause">("auto");
  const paused = playback === "pause" || (editing && playback === "auto");
  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pointer = useRef<{
    id: number;
    x: number;
    time: number;
    start: number;
  } | null>(null);
  const suppress = useRef(false);
  const position = useMotionValue(0);
  const spring = useSpring(position, settle);
  const current = wrap(turn);
  const playing =
    !paused &&
    !hovering &&
    !dragging &&
    !inspecting &&
    visible &&
    !hidden &&
    !reduced;
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  useEffect(() => {
    position.set(turn);
  }, [turn, position]);
  function move(by: number) {
    setPlayback("pause");
    setTurn((t) => t + by);
  }
  function pick(index: number, source: HTMLElement) {
    if (wide || index === current) open(index, source);
    else move(distance(index - current));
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
        move(e.key === "ArrowRight" ? 1 : -1);
        if ((e.target as HTMLElement).closest("." + styles.deck)) {
          requestAnimationFrame(() =>
            stage.current
              ?.querySelector<HTMLButtonElement>("[data-current=true]")
              ?.focus({ preventScroll: true }),
          );
        }
      }}
      tabIndex={-1}
    >
      <div
        className={styles.deck}
        data-dragging={dragging}
        onFocus={(event) => {
          if (event.target.matches(":focus-visible")) setPlayback("pause");
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHovering(true);
        }}
        onPointerLeave={(event) => {
          setHovering(false);
          if (!event.currentTarget.hasPointerCapture(event.pointerId))
            pointer.current = null;
        }}
        onPointerDown={(e) => {
          if (pointer.current || !e.isPrimary || e.button !== 0) return;
          suppress.current = false;
          pointer.current = {
            id: e.pointerId,
            x: e.clientX,
            time: e.timeStamp,
            start: turn,
          };
        }}
        onPointerMove={(e) => {
          const p = pointer.current;
          if (!p || p.id !== e.pointerId) return;
          const delta = p.x - e.clientX;
          if (!suppress.current && Math.abs(delta) < 7) return;
          if (!suppress.current) {
            e.currentTarget.setPointerCapture(e.pointerId);
            suppress.current = true;
            setDragging(true);
          }
          if (!reduced) {
            const travel = Math.tanh(
              delta / (e.currentTarget.clientWidth * (wide ? 0.13 : 0.32)),
            );
            spring.jump(p.start + travel);
          }
        }}
        onPointerUp={(e) => {
          const p = pointer.current;
          if (!p || p.id !== e.pointerId) return;
          if (suppress.current) {
            const dx = p.x - e.clientX;
            const speed = Math.abs(dx) / Math.max(1, e.timeStamp - p.time);
            if (
              Math.abs(dx) >
                e.currentTarget.clientWidth * (wide ? 0.06 : 0.12) ||
              speed > 0.11
            )
              move(Math.sign(dx));
            else spring.set(turn);
            setDragging(false);
          }
          pointer.current = null;
        }}
        onPointerCancel={() => {
          pointer.current = null;
          setDragging(false);
          spring.set(turn);
        }}
        onClickCapture={(e) => {
          if (suppress.current && e.detail) {
            e.stopPropagation();
            e.preventDefault();
            suppress.current = false;
          }
        }}
      >
        {shops.map((shop, index) => (
          <ShopCover
            key={shop.name}
            wide={wide}
            index={index}
            current={current}
            position={reduced ? position : spring}
            pick={pick}
          />
        ))}
      </div>
      <div className={styles.controls}>
        <button aria-label="Boutique précédente" onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        <span aria-live={playing ? "off" : "polite"} className={styles.counter}>
          <span className="sr-only">{shops[current].name}, </span>0{current + 1}
        </span>
        <span className={styles.line} aria-hidden="true">
          <i
            key={turn}
            style={{ animationPlayState: playing ? "running" : "paused" }}
            onAnimationEnd={() => setTurn((t) => t + 1)}
          />
        </span>
        <span className={styles.total}>0{count}</span>
        <button aria-label="Boutique suivante" onClick={() => move(1)}>
          <ArrowRight />
        </button>
        {!reduced && (
          <button
            aria-label={paused ? "Reprendre le défilé" : "Suspendre le défilé"}
            onClick={() => setPlayback(paused ? "play" : "pause")}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        )}
      </div>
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
