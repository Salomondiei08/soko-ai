"use client";

import React from "react";
import Image from "next/image";
import { StoreThemeConfig, ProductGridProps, ProductItem } from "@/types/store";
import { getSectionTheme, mapCatalogLayout } from "../section-theme";
import { MessageCircle, Plus, Check, ArrowRight } from "lucide-react";

interface ProductCatalogProps {
  store: StoreThemeConfig;
  props?: ProductGridProps;
  filteredProducts: ProductItem[];
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  addToCart: (product: ProductItem) => void;
  openWhatsAppDirect: (product: ProductItem) => void;
  addedNoticeId: string | null;
  formatPrice: (amount: number) => string;
}

export function ProductCatalog({
  store,
  props = {},
  filteredProducts,
  selectedCategory,
  setSelectedCategory,
  addToCart,
  openWhatsAppDirect,
  addedNoticeId,
  formatPrice,
}: ProductCatalogProps) {
  const t = getSectionTheme(store);
  const layout = props.layout ?? mapCatalogLayout(store);
  const title = props.title || "Notre sélection";
  const subtitle = props.subtitle || `Livraison à ${store.city}`;

  const AddButton = ({ product, full = false }: { product: ProductItem; full?: boolean }) => {
    const isJustAdded = addedNoticeId === product.id;
    return (
      <button
        onClick={() => addToCart(product)}
        style={{ backgroundColor: isJustAdded ? "#065F46" : store.primaryColor, color: isJustAdded ? "#FFFFFF" : t.onPrimary }}
        className={`${full ? "flex-1" : ""} min-h-11 py-2.5 px-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5 shadow-sm hover:brightness-110 active:scale-[0.98] transition cursor-pointer`}
      >
        {isJustAdded ? (
          <><Check className="h-3.5 w-3.5 stroke-[3]" /><span>Ajouté !</span></>
        ) : (
          <><Plus className="h-3.5 w-3.5 stroke-[3]" /><span>Ajouter au panier</span></>
        )}
      </button>
    );
  };

  const WaButton = ({ product, full = false }: { product: ProductItem; full?: boolean }) => (
    <button
      onClick={() => openWhatsAppDirect(product)}
      title="Commander directement sur WhatsApp"
      className={`${full ? "flex-1" : "col-span-1"} min-w-11 min-h-11 flex items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 border border-emerald-500/25 hover:bg-emerald-500/25 transition active:scale-95 cursor-pointer py-2.5`}
    >
      <MessageCircle className="h-4 w-4" />
    </button>
  );

  const Price = ({ product, size = "lg" }: { product: ProductItem; size?: "lg" | "sm" }) => (
    <div className="flex items-baseline gap-2">
      <span style={{ color: t.strong }} className={`${size === "lg" ? "text-lg" : "text-base"} font-semibold tracking-tight tabular-nums`}>
        {formatPrice(product.price)}
      </span>
      {product.originalPrice && (
        <span className="text-sm opacity-75 line-through">{formatPrice(product.originalPrice)}</span>
      )}
    </div>
  );

  const renderGrid = () => (
    <div className="grid grid-cols-1 @2xl/shop:grid-cols-2 @5xl/shop:grid-cols-3 gap-6">
      {filteredProducts.map((product) => (
        <div
          key={product.id}
          style={{ backgroundColor: t.isDark ? "#12141C" : "#FFFFFF", borderColor: t.isDark ? "rgba(255,255,255,0.08)" : t.isWarm ? "#FDE68A" : "rgba(0,0,0,0.08)" }}
          className="group relative rounded-2xl border overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col"
        >
          <div className="relative aspect-[4/3] w-full bg-black/10 overflow-hidden">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            {product.badge && (
              <span style={{ backgroundColor: store.primaryColor, color: t.onPrimary }} className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-bold text-white uppercase tracking-wider shadow-md">
                {product.badge}
              </span>
            )}
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-rose-600 text-xs font-bold text-white uppercase shadow-md">Promo</span>
            )}
          </div>
          <div className="p-4 @2xl/shop:p-5 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <h4 style={{ color: t.strong }} className="font-semibold text-base leading-snug">{product.name}</h4>
              <p style={{ color: t.muted }} className="text-sm line-clamp-2 leading-relaxed">{product.description}</p>
            </div>
            <div className="pt-2 border-t border-black/5 dark:border-white/5 space-y-3">
              <Price product={product} />
              <div className="grid grid-cols-4 gap-2">
                <div className="col-span-3 flex"><AddButton product={product} full /></div>
                <WaButton product={product} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderEditorial = () => {
    const [feature, ...rest] = filteredProducts;
    if (!feature) return null;
    return (
      <div className="space-y-6">
        <div
          style={{ backgroundColor: t.isDark ? "#12141C" : "#FFFFFF", borderColor: t.border }}
          className="grid grid-cols-1 @3xl/shop:grid-cols-2 rounded-3xl border overflow-hidden shadow-md group"
        >
          <div className="relative aspect-[4/3] @3xl/shop:aspect-auto @3xl/shop:min-h-[380px] overflow-hidden">
            <img src={feature.image} alt={feature.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
            {feature.badge && (
              <span style={{ backgroundColor: store.primaryColor, color: t.onPrimary }} className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold text-white uppercase tracking-wider shadow-lg">
                {feature.badge}
              </span>
            )}
          </div>
          <div className="p-6 @2xl/shop:p-10 flex flex-col justify-center space-y-4">
            <span style={{ color: store.primaryColor }} className="text-xs font-semibold uppercase tracking-[0.12em]">Pièce maîtresse</span>
            <h4 style={{ color: t.strong, fontFamily: t.headingFont }} className="text-3xl @2xl/shop:text-4xl font-medium tracking-tight">{feature.name}</h4>
            <p style={{ color: t.muted }} className="text-sm leading-relaxed">{feature.description}</p>
            <Price product={feature} />
            <div className="pt-2 flex flex-wrap gap-3">
              <div className="flex-1 min-w-[160px] flex"><AddButton product={feature} full /></div>
              <div className="flex min-w-[60px]"><WaButton product={feature} full /></div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 @2xl/shop:grid-cols-2 @5xl/shop:grid-cols-3 gap-6">
          {rest.map((product) => (
            <div
              key={product.id}
              style={{ backgroundColor: t.isDark ? "#12141C" : "#FFFFFF", borderColor: t.border }}
              className="group rounded-2xl border overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <div className="p-4 space-y-3">
                <h4 style={{ color: t.strong }} className="font-bold text-sm line-clamp-1">{product.name}</h4>
                <Price product={product} size="sm" />
                <div className="flex gap-2"><AddButton product={product} full /><WaButton product={product} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderMasonry = () => (
    <div className="columns-1 @2xl/shop:columns-2 @7xl/shop:columns-3 gap-5 [column-fill:_balance]">
      {filteredProducts.map((product, i) => (
        <div
          key={product.id}
          style={{ backgroundColor: t.isDark ? "#12141C" : "#FFFFFF", borderColor: t.border }}
          className="group mb-5 break-inside-avoid rounded-2xl border overflow-hidden shadow-sm hover:shadow-lg transition"
        >
          <div className={`relative overflow-hidden ${i % 3 === 0 ? "aspect-[3/4]" : i % 3 === 1 ? "aspect-square" : "aspect-[4/5]"}`}>
            <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            {product.badge && (
              <span style={{ backgroundColor: store.primaryColor, color: t.onPrimary }} className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-bold text-white uppercase tracking-wider shadow-md">{product.badge}</span>
            )}
          </div>
          <div className="p-4 space-y-2.5">
            <h4 style={{ color: t.strong }} className="font-bold text-sm line-clamp-1">{product.name}</h4>
            <Price product={product} size="sm" />
            <div className="flex gap-2"><AddButton product={product} full /><WaButton product={product} /></div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderMinimalList = () => (
    <div className="divide-y" style={{ borderColor: t.border }}>
      {filteredProducts.map((product) => (
        <div key={product.id} className="flex items-center gap-4 py-4 group border-t first:border-t-0" style={{ borderColor: t.border }}>
          <div className="h-20 w-20 @2xl/shop:h-24 @2xl/shop:w-24 rounded-xl overflow-hidden shrink-0 bg-black/5">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 style={{ color: t.strong }} className="font-bold text-sm line-clamp-1">{product.name}</h4>
            <p style={{ color: t.muted }} className="text-sm line-clamp-1 mt-0.5">{product.description}</p>
            <div className="mt-2"><Price product={product} size="sm" /></div>
          </div>
          <div className="hidden @2xl/shop:flex items-center gap-2 shrink-0">
            <div className="w-40"><AddButton product={product} full /></div>
            <div className="w-12"><WaButton product={product} full /></div>
          </div>
          <button
            onClick={() => addToCart(product)}
            style={{ backgroundColor: store.primaryColor, color: t.onPrimary }}
            className="@2xl/shop:hidden h-11 w-11 rounded-xl flex items-center justify-center shrink-0"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
          </button>
        </div>
      ))}
    </div>
  );

  const layouts: Record<string, () => React.ReactElement | null> = {
    grid: renderGrid,
    editorial_cards: renderEditorial,
    masonry: renderMasonry,
    minimal_list: renderMinimalList,
  };
  const renderLayout = layouts[layout] ?? renderGrid;

  return (
    <main id="catalog" className="scroll-mt-20 max-w-6xl mx-auto px-4 @2xl/shop:px-6 py-8 @2xl/shop:py-12 space-y-8 w-full">
      <div className="flex flex-col @2xl/shop:flex-row @2xl/shop:items-end justify-between gap-4 border-b pb-4" style={{ borderColor: t.border }}>
        <div>
          <h3 style={{ color: t.strong, fontFamily: t.headingFont }} className="text-3xl @2xl/shop:text-4xl font-medium tracking-tight">{title}</h3>
          <p style={{ color: t.muted }} className="text-sm mt-1">{subtitle}</p>
        </div>
        <span style={{ color: t.muted }} className="text-sm">{filteredProducts.length} {filteredProducts.length > 1 ? "articles" : "article"}</span>
      </div>

      {store.categories && store.categories.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedCategory("all")}
            style={selectedCategory === "all" ? { backgroundColor: store.primaryColor, color: t.onPrimary } : { backgroundColor: t.isDark ? "#171A24" : "#FFFFFF", borderColor: t.border, color: t.isDark ? "#D1D5DB" : "#4B5563" }}
            className="min-h-11 px-3 py-2 rounded-full text-sm font-medium transition border cursor-pointer shadow-xs"
          >
            Tous les articles
          </button>
          {store.categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              style={selectedCategory === cat.id ? { backgroundColor: store.primaryColor, color: t.onPrimary } : { backgroundColor: t.isDark ? "#171A24" : "#FFFFFF", borderColor: t.border, color: t.isDark ? "#D1D5DB" : "#4B5563" }}
              className="min-h-11 px-3 py-2 rounded-full text-sm font-medium transition border cursor-pointer shadow-xs"
            >
              {cat.icon && <span className="mr-1.5">{cat.icon}</span>}
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {store.sector === "mode" && layout === "grid" ? (
        <div className="@container">
          <div className="grid grid-cols-2 @3xl:grid-cols-4 gap-x-3 gap-y-8">
            {filteredProducts.map(product => (
              <article key={product.id} className="min-w-0">
                <div className="relative aspect-[4/5] overflow-hidden bg-stone-200">
                  <Image unoptimized fill className="object-cover" src={product.image} alt={product.description || product.name}/>
                  <button disabled={!product.inStock} aria-label={`Ajouter ${product.name} au panier`} onClick={() => addToCart(product)}
                    className="absolute bottom-2 right-2 grid size-11 place-items-center rounded-full bg-white text-stone-950 disabled:opacity-50">
                    {addedNoticeId === product.id ? <Check size={19}/> : <Plus size={19}/>}
                  </button>
                </div>
                <h4 className="mt-3 text-base font-semibold">{product.name}</h4>
                <p className="text-sm tabular-nums">{product.inStock ? formatPrice(product.price) : "Épuisé"}</p>
              </article>
            ))}
          </div>
        </div>
      ) : renderLayout()}

      <div className="pt-2 flex justify-center">
        <a
          href={`https://wa.me/${(store.merchantWhatsapp || "2250700000000").replace(/[^0-9]/g, "")}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold px-5 py-3 rounded-full border transition hover:opacity-80"
          style={{ borderColor: store.primaryColor, color: store.primaryColor }}
        >
          <span>Une question ? Commandez sur WhatsApp</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </main>
  );
}
