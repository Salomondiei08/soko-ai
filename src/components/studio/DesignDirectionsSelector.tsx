"use client";

import { Check } from "lucide-react";
import type { DesignDirection } from "@/types/store";

export function DesignDirectionsSelector({
  directions,
  selectedDirectionId,
  onSelectDirection,
}: {
  directions: DesignDirection[];
  selectedDirectionId: string;
  onSelectDirection: (direction: DesignDirection) => void;
}) {
  if (!directions.length) return null;
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-3 text-base font-semibold">
        Style de la boutique
      </legend>
      {directions.map((direction) => (
        <button
          key={direction.id}
          type="button"
          aria-pressed={direction.id === selectedDirectionId}
          onClick={() => onSelectDirection(direction)}
          className="group flex w-full items-center gap-3 min-h-16 rounded-xl border border-white/10 px-3 py-2 text-left text-sm font-medium cursor-pointer hover:bg-white/5 aria-pressed:border-orange-400 aria-pressed:bg-orange-400/5"
        >
          <span className="flex -space-x-2" aria-hidden="true">
            {[
              direction.primaryColor,
              direction.accentColor,
              direction.backgroundColor,
            ].map((color, i) => (
              <span
                key={i}
                className="size-6 rounded-full border border-white/25"
                style={{ backgroundColor: color }}
              />
            ))}
          </span>
          <span className="flex-1">
            {direction.name.replace(/^Direction #\d+ [^(\p{L}]+/u, "")}
          </span>
          <Check
            size={18}
            className="invisible group-aria-pressed:visible text-orange-300"
          />
        </button>
      ))}
    </fieldset>
  );
}
