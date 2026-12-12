"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useMotionPreference } from "./useMotionPreference";

/** Keep the source and the heading aligned while the dialog unfolds around its photo. */
export function CenterStage({
  source,
  kind,
  titleId,
  close,
  children,
}: {
  source: HTMLElement;
  kind: "shop" | "prompt";
  titleId: string;
  close: (apply: boolean) => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const animation = useRef<Animation | null>(null);
  const exiting = useRef(false);
  const reduced = useMotionPreference();
  useLayoutEffect(() => {
    const panel = dialog.current!;
    const origin = source.getBoundingClientRect();
    panel.showModal();
    const field = panel.querySelector("textarea");
    if (field) {
      field.focus({ preventScroll: true });
      const pos =
        source instanceof HTMLTextAreaElement
          ? source.selectionStart
          : field.value.length;
      field.setSelectionRange(pos, pos);
    }
    if (!reduced) {
      const target = panel.getBoundingClientRect();
      const x = origin.left + origin.width / 2 - target.left - target.width / 2;
      const y = origin.top + origin.height / 2 - target.top - target.height / 2;
      const ease = getComputedStyle(panel).getPropertyValue("--out").trim();
      const fold = kind === "shop" && matchMedia("(min-width:761px)").matches;
      const scale = Math.min(
        0.94,
        Math.max(0.42, (origin.width / target.width) * (fold ? 2 : 1)),
      );
      // Show the photo alone in the middle, then reveal the adjacent page.
      const entry = fold
        ? [
            {
              transform: `translate3d(${x + (target.width * scale) / 4}px,${y}px,0) scale(${scale})`,
              clipPath: "inset(0 50% 0 0 round 18px)",
              opacity: 0.7,
              easing: ease,
            },
            {
              transform: "translate3d(24%,0,0) scale(.95)",
              clipPath: "inset(0 50% 0 0 round 18px)",
              opacity: 1,
              offset: 0.43,
              easing: ease,
            },
            {
              transform: "translate3d(0,0,0) scale(1)",
              clipPath: "inset(0 0% 0 0 round 18px)",
              opacity: 1,
            },
          ]
        : [
            {
              transform: `translate3d(${x}px,${y}px,0) scale(${scale})`,
              opacity: 0.2,
              clipPath: "inset(8% 0 8% 0 round 24px)",
              easing: ease,
            },
            {
              transform: "translate3d(0,0,0) scale(1)",
              opacity: 1,
              clipPath: "inset(0 0 0 0 round 20px)",
            },
          ];
      animation.current = panel.animate(entry, {
        duration: fold ? 820 : 500,
        fill: "both",
      });
    }
    return () => {
      animation.current?.cancel();
      panel.close();
    };
  }, [source, kind, reduced]);
  function dismiss(apply = false) {
    if (exiting.current) return;
    exiting.current = true;
    const panel = dialog.current!;
    panel.dataset.closing = "true";
    const finish = () => {
      panel.close();
      close(apply);
    };
    const active = animation.current;
    if (!active || reduced) {
      finish();
      return;
    }
    active.onfinish = finish;
    active.playbackRate = kind === "shop" ? -2.45 : -2;
    active.play();
  }
  return (
    <dialog
      className={"center-stage " + kind + "-stage"}
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
        else if ((e.target as Element).closest("[data-apply-shop]"))
          dismiss(true);
      }}
    >
      <div className="stage-content">
        {children}
        <button
          className="stage-close"
          type="button"
          aria-label="Fermer"
          onClick={() => dismiss()}
        >
          <X size={21} />
        </button>
      </div>
    </dialog>
  );
}
