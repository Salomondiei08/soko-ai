"use client";

import React, { useState } from "react";
import {
  StoreThemeConfig,
  PlacedOrder,
  DesignDirection,
  ClarificationQuestion,
  OrderLineItem,
} from "@/types/store";
import { StorefrontView } from "@/components/storefront/StorefrontView";
import { LiveOrdersDashboard } from "./LiveOrdersDashboard";
import { Setup } from "./Setup";
import { Brand, ThemeSwitch } from "../landing/Brand";
import { AgentGenerationProgress } from "./AgentGenerationProgress";
import { WaitingForAnswersCard } from "./WaitingForAnswersCard";
import { DesignDirectionsSelector } from "./DesignDirectionsSelector";
import { InteractiveQuestionFlow } from "./InteractiveQuestionFlow";

import {
  generateDirectionsForStore,
  generateQuestionsForStore,
  createStoreFromPromptAndAnswers,
} from "@/lib/design-directions";
import {
  StoreBrief,
  DiscoveryQuestion,
  briefToSummaryQuestions,
  briefToLegacyAnswers,
  updateBriefAnswer,
  slugify,
} from "@/lib/store-brief";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import {
  ExternalLink,
  ArrowUp,
  Sparkles,
  Smartphone,
  Monitor,
  Copy,
  CheckCircle2,
  Share2,
  X,
} from "lucide-react";
import confetti from "canvas-confetti";

interface LovableWorkspaceProps {
  store: StoreThemeConfig;
  setStore: React.Dispatch<React.SetStateAction<StoreThemeConfig>>;
  orders: PlacedOrder[];
  initialPrompt?: string;
  initialDirections?: DesignDirection[];
  initialQuestions?: ClarificationQuestion[];
  onNewOrder: (order: {
    customerName: string;
    customerPhone: string;
    zone: { id: string; name: string; fee: number };
    landmark: string;
    paymentMethod: string;
    total: number;
    items: OrderLineItem[];
  }) => void;
}

export function LovableWorkspace({
  store,
  setStore,
  orders,
  initialPrompt = "",
  initialDirections,
  initialQuestions,
  onNewOrder,
}: LovableWorkspaceProps) {
  const [chatInput, setChatInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">("desktop");
  const [activeTab, setActiveTab] = useState<"preview" | "orders">("preview");
  const [editing, setEditing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [convexStoreId, setConvexStoreId] = useState<Id<"stores"> | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Studio Flow Stages: "questions" -> "generating" -> "ready"
  // On commence TOUJOURS par les questions de découverte : l'IA comprend le besoin avant de créer.
  const [flowStage, setFlowStage] = useState<
    "questions" | "generating" | "ready"
  >("questions");
  const [brief, setBrief] = useState<StoreBrief | null>(null);
  const [discoveryQuestions, setDiscoveryQuestions] = useState<
    DiscoveryQuestion[]
  >([]);

  // 3 Templates / Design Directions
  const [directions, setDirections] = useState<DesignDirection[]>(() => {
    return initialDirections && initialDirections.length > 0
      ? initialDirections
      : generateDirectionsForStore(store, initialPrompt);
  });
  const [selectedDirectionId, setSelectedDirectionId] =
    useState<string>("dir-1");

  // Interactive Clarification Questions
  const [questions, setQuestions] = useState<ClarificationQuestion[]>(() => {
    return initialQuestions && initialQuestions.length > 0
      ? initialQuestions
      : generateQuestionsForStore(store, initialPrompt);
  });

  // Convex mutations
  const saveStoreMutation = useMutation(api.stores.saveStore);
  const syncStoreProductsMutation = useMutation(api.products.syncStoreProducts);
  const createOrderMutation = useMutation(api.orders.createOrder);

  // Chat message history
  const [messages, setMessages] = useState<
    { id: string; role: "user" | "assistant"; text: string }[]
  >(() =>
    initialPrompt
      ? [{ id: "init-prompt", role: "user" as const, text: initialPrompt }]
      : [],
  );

  /** Appelle le générateur avec le cahier des charges et applique le résultat. */
  const generateFromBrief = async (
    nextBrief: StoreBrief,
    dq: DiscoveryQuestion[],
  ) => {
    setIsThinking(true);
    try {
      const res = await fetch("/api/generate-store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: nextBrief.prompt, brief: nextBrief }),
      });

      const data = await res.json();
      if (!data.success || !data.store || !data.directions?.length) {
        throw new Error(data.error || "Génération incomplète");
      }
      setStore(data.store);
      setDirections(data.directions);
      setSelectedDirectionId(data.directions[0].id);
      setQuestions(briefToSummaryQuestions(nextBrief, dq));
      return data.store as StoreThemeConfig;
    } catch (err) {
      console.error("Erreur génération:", err);
      const { store: newStore, directions: newDirs } =
        createStoreFromPromptAndAnswers(
          nextBrief.prompt,
          briefToLegacyAnswers(nextBrief),
        );
      setStore(newStore);
      setDirections(newDirs);
      setSelectedDirectionId(newDirs[0].id);
      setQuestions(briefToSummaryQuestions(nextBrief, dq));
      return newStore;
    } finally {
      setIsThinking(false);
    }
  };

  // Quand le commerçant a validé son cahier des charges
  const handleQuestionsCompleted = async (
    nextBrief: StoreBrief,
    dq: DiscoveryQuestion[],
  ) => {
    setBrief(nextBrief);
    setDiscoveryQuestions(dq);
    setFlowStage("generating");

    const generated = await generateFromBrief(nextBrief, dq);
    setMessages((prev) => [
      ...prev,
      {
        id: `ai-ready-${Date.now()}`,
        role: "assistant",
        text: `Vérifiez les ${generated.products.length} articles, les prix et les coordonnées de ${generated.storeName} avant de publier.`,
      },
    ]);
    setFlowStage("ready");
  };

  // When user clicks one of the 3 templates
  const handleSelectDirection = (direction: DesignDirection) => {
    setSelectedDirectionId(direction.id);

    setStore((prev) => ({
      ...prev,
      primaryColor: direction.primaryColor,
      secondaryColor: direction.secondaryColor,
      accentColor: direction.accentColor,
      backgroundColor: direction.backgroundColor,
      textColor: direction.textColor,
      fontHeading: direction.fontHeading,
      fontBody: direction.fontBody,
      style: direction.style,
      hero: {
        ...prev.hero,
        headline: direction.heroHeadline,
        subheadline: direction.heroSubheadline,
        badgeText: direction.badgeText,
        ctaText: direction.ctaText,
        backgroundImage: direction.previewImage,
      },
      products:
        direction.products && direction.products.length > 0
          ? direction.products
          : prev.products,
      storytelling: direction.storytelling || prev.storytelling,
      testimonials: direction.testimonials || prev.testimonials,
      deliveryZones: direction.deliveryZones || prev.deliveryZones,
      layoutStructure: direction.layoutStructure || prev.layoutStructure,
      sections: direction.sections || prev.sections,
    }));
  };

  // Modify answers from summary card
  const handleSummaryAnswerChange = (questionId: string, newAnswer: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId ? { ...q, currentAnswer: newAnswer } : q,
      ),
    );

    if (!brief) {
      if (questionId === "q-name" || questionId === "name") {
        setStore((prev) => ({
          ...prev,
          storeName: newAnswer,
          slug: slugify(newAnswer),
        }));
      }
      return;
    }

    const nextBrief = updateBriefAnswer(brief, questionId, newAnswer);
    setBrief(nextBrief);

    if (questionId === "name") {
      // Changement de nom : pas besoin de tout régénérer
      setStore((prev) => ({
        ...prev,
        storeName: newAnswer,
        slug: slugify(newAnswer),
      }));
      return;
    }

    // Toute autre réponse modifiée → régénération fidèle au nouveau cahier des charges
    setMessages((prev) => [
      ...prev,
      {
        id: `ai-regen-${Date.now()}`,
        role: "assistant",
        text: `Je réadapte la boutique à votre nouvelle réponse : "${newAnswer}"…`,
      },
    ]);
    generateFromBrief(nextBrief, discoveryQuestions);
  };

  // Bottom chat instruction
  const handleSendInstruction = async () => {
    if (!chatInput.trim() || isThinking || flowStage !== "ready") return;

    const instruction = chatInput.trim();
    setChatInput("");
    setIsThinking(true);

    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, role: "user", text: instruction },
    ]);

    try {
      const res = await fetch("/api/edit-store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentStore: store,
          instruction,
        }),
      });

      const data = await res.json();
      if (
        !data.success ||
        !data.store ||
        JSON.stringify(data.store) === JSON.stringify(store)
      )
        throw new Error("Modification non appliquée");
      setStore(data.store);
      setDirections((prevDirs) =>
        prevDirs.map((d) =>
          d.id === selectedDirectionId
            ? {
                ...d,
                primaryColor: data.store.primaryColor || d.primaryColor,
                heroHeadline: data.store.hero?.headline || d.heroHeadline,
                heroSubheadline:
                  data.store.hero?.subheadline || d.heroSubheadline,
                products:
                  data.store.products && data.store.products.length > 0
                    ? data.store.products
                    : d.products,
              }
            : d,
        ),
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          text: `Modifications appliquées à "${data.store.storeName}". L'aperçu à droite a été mis à jour.`,
        },
      ]);
    } catch (err) {
      console.error("Erreur modification:", err);
      setChatInput(instruction);
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          role: "assistant",
          text: "Aucune modification appliquée. Vous pouvez ajuster le style et vos réponses dans le panneau.",
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handlePublish = async () => {
    if (!store.products.length) {
      setPublishError("Ajoutez des produits avant de publier.");
      return;
    }
    setPublishError("");
    setIsPublishing(true);
    try {
      const res = await saveStoreMutation({
        slug: store.slug || "ma-boutique",
        name: store.storeName,
        tagline: store.tagline,
        description: store.description,
        sector: store.sector,
        country: store.country,
        city: store.city,
        currency: store.currency,
        currencySymbol: store.currencySymbol,
        whatsappNumber: store.merchantWhatsapp,
        phone: store.merchantPhone,
        isPublished: true,
        themeConfig: {
          primaryColor: store.primaryColor,
          secondaryColor: store.secondaryColor,
          accentColor: store.accentColor,
          backgroundColor: store.backgroundColor,
          textColor: store.textColor,
          fontHeading: store.fontHeading,
          fontBody: store.fontBody,
          style: store.style,
        },
        hero: store.hero,
        deliveryZones: store.deliveryZones,
        paymentMethods: store.paymentMethods,
        categories: store.categories,
        trustBadges: store.trustBadges,
        rawConfig: JSON.stringify(store),
      });

      if (res.storeId) {
        setConvexStoreId(res.storeId);
        if (store.products && store.products.length > 0) {
          await syncStoreProductsMutation({
            storeId: res.storeId,
            products: store.products.map((p) => ({
              name: p.name,
              description: p.description,
              price: p.price,
              originalPrice: p.originalPrice,
              category: p.category,
              image: p.image,
              inStock: p.inStock,
              badge: p.badge,
              variants: p.variants,
            })),
          });
        }
      }

      if (!res.storeId) throw new Error("Publication non confirmée");
      setShowPublishModal(true);
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.25 },
      });
    } catch (err) {
      console.error("Erreur publication Convex:", err);
      setPublishError(
        "Publication non confirmée. Vérifiez votre connexion et réessayez.",
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const handleInterceptNewOrder = async (
    orderData: Parameters<typeof onNewOrder>[0],
  ) => {
    if (convexStoreId) {
      await createOrderMutation({
        storeId: convexStoreId,
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone,
        deliveryCommune: orderData.zone.name,
        deliveryLandmark: orderData.landmark,
        paymentMethod: orderData.paymentMethod,
        items: orderData.items,
      });
    }
    onNewOrder(orderData);
    setActiveTab("orders");
    setEditing(false);
  };

  const liveStoreUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/store/${store.slug || "demo"}`
      : `/store/${store.slug || "demo"}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(liveStoreUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (flowStage !== "ready") {
    return (
      <Setup
        title={
          flowStage === "questions"
            ? "Votre projet"
            : "Création de votre boutique"
        }
      >
        {flowStage === "questions" ? (
          <InteractiveQuestionFlow
            prompt={initialPrompt}
            onComplete={handleQuestionsCompleted}
          />
        ) : (
          <div className="dark rounded-2xl bg-slate-950 p-5 text-white">
            <AgentGenerationProgress
              prompt={brief?.prompt || initialPrompt}
              storeName={store.storeName}
            />
          </div>
        )}
      </Setup>
    );
  }

  return (
    <div className="flex flex-col h-dvh overflow-hidden bg-[var(--canvas)] text-[var(--ink)]">
      <header className="workbar">
        <Brand />
        <span className="shop-name">{store.storeName}</span>
        <div className="tabs">
          <button
            className="lg:hidden"
            aria-pressed={editing}
            onClick={() => setEditing(true)}
          >
            Modifier
          </button>
          <button
            aria-pressed={!editing && activeTab === "preview"}
            onClick={() => {
              setEditing(false);
              setActiveTab("preview");
            }}
          >
            Aperçu
          </button>
          <button
            aria-pressed={!editing && activeTab === "orders"}
            onClick={() => {
              setEditing(false);
              setActiveTab("orders");
            }}
          >
            Commandes
          </button>
        </div>
        {activeTab === "preview" && (
          <button
            className="device"
            aria-label="Changer de format"
            onClick={() =>
              setDeviceMode(deviceMode === "desktop" ? "mobile" : "desktop")
            }
          >
            {deviceMode === "desktop" ? (
              <Smartphone size={18} />
            ) : (
              <Monitor size={18} />
            )}
          </button>
        )}
        <ThemeSwitch />
        <button
          className="publish"
          onClick={handlePublish}
          disabled={isPublishing || isThinking}
        >
          {isPublishing ? "Publication…" : "Publier"}
        </button>
      </header>
      {publishError && (
        <p role="alert" className="notice">
          {publishError}
        </p>
      )}
      <div className="flex-1 flex overflow-hidden p-2 lg:p-3 gap-3">
        <section
          className={`edit-panel w-full lg:w-[31%] lg:min-w-80 ${editing ? "flex" : "hidden"} lg:flex flex-col rounded-2xl bg-[var(--paper)] border border-[var(--line)] overflow-hidden`}
        >
          {/* Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            <div className="space-y-3">
              {messages.map((m) => (
                <p
                  key={m.id}
                  className={
                    m.role === "user"
                      ? "rounded-2xl bg-[var(--canvas)] p-4 text-sm leading-relaxed"
                      : "text-sm leading-relaxed text-[var(--quiet)]"
                  }
                >
                  {m.text}
                </p>
              ))}
            </div>
            <DesignDirectionsSelector
              directions={directions}
              selectedDirectionId={selectedDirectionId}
              onSelectDirection={handleSelectDirection}
            />

            {/* 📝 ANSWERS SUMMARY CARD (COLLAPSIBLE / EDITABLE) */}
            <WaitingForAnswersCard
              questions={questions}
              onAnswerChange={handleSummaryAnswerChange}
            />

            {/* Chat thinking indicator with AgentActivity + TodoList */}
            {isThinking && flowStage === "ready" && (
              <AgentGenerationProgress
                isModifying
                prompt={chatInput}
                storeName={store.storeName}
              />
            )}
          </div>

          {/* Bottom Chat Input Bar */}
          <div className="p-3 border-t border-[var(--line)]">
            <div className="rounded-2xl bg-[var(--canvas)] border border-[var(--line)] p-2.5 space-y-2 focus-within:border-blue-500/50 transition">
              <textarea
                rows={2}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendInstruction();
                  }
                }}
                placeholder="Que souhaitez-vous modifier ?"
                className="w-full bg-transparent text-base text-[var(--ink)] placeholder:text-[var(--quiet)] focus:outline-none resize-none leading-relaxed"
              />

              <div className="flex justify-end">
                <div>
                  <button
                    aria-label="Envoyer la modification"
                    onClick={handleSendInstruction}
                    disabled={isThinking || !chatInput.trim()}
                    className="h-11 w-11 rounded-full bg-[var(--ink)] text-[var(--paper)] flex items-center justify-center transition disabled:opacity-30 active:scale-95 shadow-sm cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── RIGHT PANE: LIVE PREVIEW (100% IDENTICAL TO SELECTED TEMPLATE) ── */}
        <section
          className={`${editing ? "hidden" : "flex"} lg:flex min-w-0 flex-1 flex-col rounded-2xl bg-[#0F1015] overflow-hidden relative`}
        >
          {activeTab === "orders" ? (
            <LiveOrdersDashboard
              storeId={convexStoreId}
              localOrders={orders}
              currencySymbol={store.currencySymbol}
            />
          ) : (
            <div className="flex-1 overflow-auto flex items-center justify-center bg-[var(--canvas)]">
              {deviceMode === "mobile" ? (
                /* Mobile Frame (iPhone 375px) */
                <div className="relative w-[365px] max-w-full h-[720px] max-h-[88vh] bg-black rounded-[42px] p-2.5 shadow-2xl border-4 border-slate-800 ring-1 ring-white/10 flex flex-col shrink-0 animate-in zoom-in-95 duration-200">
                  <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-24 h-4 bg-black rounded-full z-40 flex items-center justify-end px-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/70" />
                  </div>
                  <div className="w-full h-full rounded-[32px] overflow-hidden shadow-inner flex flex-col relative">
                    <div className="flex-1 overflow-y-auto overflow-x-hidden">
                      <StorefrontView
                        store={store}
                        onOrderCompleted={handleInterceptNewOrder}
                      />
                    </div>
                  </div>
                  <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-28 h-1 bg-slate-700 rounded-full" />
                </div>
              ) : (
                /* Desktop Full-width Frame */
                <div className="w-full h-full rounded-xl overflow-hidden border border-[var(--line)] flex flex-col">
                  <div className="flex-1 overflow-y-auto overflow-x-hidden">
                    <StorefrontView
                      store={store}
                      onOrderCompleted={handleInterceptNewOrder}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* 🚀 PUBLISH MODAL */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#12131A] border border-blue-500/30 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowPublishModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center space-y-2">
              <div className="h-16 w-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto shadow-inner">
                <Sparkles className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-black text-white">
                Votre boutique est en ligne !
              </h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Ouvrez votre boutique pour vérifier le catalogue avant de
                partager le lien.
              </p>
            </div>

            {/* URL Box */}
            <div className="bg-[#0A0A0E] border border-white/10 rounded-2xl p-3 flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-blue-300 truncate">
                {liveStoreUrl}
              </span>
              <button
                onClick={copyToClipboard}
                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition cursor-pointer"
              >
                {copiedLink ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedLink ? "Copié !" : "Copier"}</span>
              </button>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3">
              <a
                href={liveStoreUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-lg shadow-blue-600/30"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Ouvrir en direct</span>
              </a>

              <a
                href={`https://wa.me/?text=D%C3%A9couvrez%20notre%20boutique%20en%20ligne%20sur%20${encodeURIComponent(liveStoreUrl)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 font-bold text-xs transition"
              >
                <Share2 className="h-4 w-4" />
                <span>Partager WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
