import { StoreThemeConfig } from "@/types/store";

const storeFonts: Record<string, string> = {
  "playfair display": "var(--font-editorial)",
  "space grotesk": '"Space Grotesk Variable", var(--font-ui)',
  "plus jakarta sans": '"Plus Jakarta Sans Variable", var(--font-ui)',
  outfit: '"Outfit Variable", var(--font-ui)',
  "dm sans": "var(--font-ui)",
};

/** Older themes persist a CSS stack, while newer themes store just the family. */
export function storeFont(value?: string) {
  const family = value?.split(",")[0].trim().replace(/["']/g, "").toLowerCase();
  return (
    (family && Object.hasOwn(storeFonts, family) && storeFonts[family]) ||
    "var(--font-ui)"
  );
}

/** Pick the higher-contrast foreground for merchant-supplied hex colours. */
export function foregroundFor(color: string) {
  const hex = color?.replace(/^#/, "");
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex)) return "#FFFFFF";
  const rgb = hex.length === 3 ? hex.replace(/./g, "$&$&") : hex;
  const [r, g, b] = [0, 2, 4].map((offset) => {
    const value = parseInt(rgb.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000000" : "#FFFFFF";
}

export interface SectionTheme {
  isDark: boolean;
  isWarm: boolean;
  isArtisanat: boolean;
  headingFont: string;
  bodyFont: string;
  onPrimary: string;
  surface: string;
  border: string;
  muted: string;
  strong: string;
  sectionBg: string;
}

export function getSectionTheme(store: StoreThemeConfig): SectionTheme {
  const isDark =
    store.style === "modern" ||
    Boolean(
      store.backgroundColor &&
      (store.backgroundColor.startsWith("#0") ||
        store.backgroundColor.startsWith("#1")),
    );
  const isWarm = store.style === "warm";
  const isArtisanat = store.style === "artisanat";

  return {
    isDark,
    isWarm,
    isArtisanat,
    headingFont: storeFont(store.fontHeading),
    bodyFont: storeFont(store.fontBody),
    onPrimary: foregroundFor(store.primaryColor),
    surface: isDark ? "#12141C" : isWarm ? "#FFFDF5" : "#FFFFFF",
    border: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
    muted: isDark ? "#9CA3AF" : "#595959",
    strong: isDark ? "#FFFFFF" : "#1C1917",
    sectionBg: isDark ? "#0E1017" : isWarm ? "#FFFDF5" : "#FFFFFF",
  };
}

/** Map the AI's layoutStructure.heroType to an implementable hero variant. */
export function mapHeroType(store: StoreThemeConfig): string {
  const heroType = store.layoutStructure?.heroType;
  switch (heroType) {
    case "split_card":
      return "split";
    case "full_banner":
      return "full_banner";
    case "minimal_type":
      return "minimal";
    case "editorial_fashion":
      return "editorial";
    case "bento_grid":
      return "bento";
  }
  // Pas de layoutStructure (presets locaux) : on dérive du style/secteur.
  switch (store.style) {
    case "modern":
      return "bento";
    case "luxe":
      return "editorial";
    case "minimalist":
      return "minimal";
    case "warm":
      return "full_banner";
    case "artisanat":
      return "split";
    case "streetwear":
      return "bento";
    default:
      return store.sector === "mode" || store.sector === "luxe"
        ? "editorial"
        : "centered";
  }
}

/** Map the AI's layoutStructure.catalogLayout to an implementable catalog layout. */
export function mapCatalogLayout(store: StoreThemeConfig): string {
  if (store.layoutStructure?.catalogLayout) {
    return store.layoutStructure.catalogLayout;
  }
  // Pas de layoutStructure : on dérive du secteur pour varier les rendus.
  switch (store.sector) {
    case "luxe":
      return "editorial_cards";
    case "mode":
    case "beaute":
      return "masonry";
    case "tech":
    case "general":
      return "minimal_list";
    default:
      return "grid";
  }
}
