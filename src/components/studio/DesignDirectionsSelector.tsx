import { Check } from "lucide-react";
import type { DesignDirection } from "@/types/store";

interface Props {
  directions: DesignDirection[];
  selectedDirectionId: string;
  onSelectDirection: (direction: DesignDirection) => void;
}

export function DesignDirectionsSelector({
  directions,
  selectedDirectionId,
  onSelectDirection,
}: Props) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-3 text-xl font-semibold">
        Style de la boutique
      </legend>
      {directions.map((direction) => {
        const selected = direction.id === selectedDirectionId;
        return (
          <button
            key={direction.id}
            aria-pressed={selected}
            onClick={() => onSelectDirection(direction)}
            className="flex w-full gap-3 items-center rounded-xl border border-[var(--line)] p-3 text-left hover:bg-[var(--canvas)] aria-pressed:border-[var(--ink)] aria-pressed:bg-[var(--canvas)]"
          >
            <span className="flex -space-x-2" aria-hidden="true">
              {[
                direction.backgroundColor,
                direction.primaryColor,
                direction.secondaryColor,
              ].map((color, index) => (
                <span
                  key={index}
                  style={{ backgroundColor: color }}
                  className="size-6 rounded-full border border-white/35"
                />
              ))}
            </span>
            <span className="flex-1 text-sm font-medium">
              {direction.name.replace(/^Direction #\d+ \((.*)\)$/, "$1")}
            </span>
            {selected && <Check size={18} />}
          </button>
        );
      })}
    </fieldset>
  );
}
