"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { InteractiveQuestionFlow } from "@/components/studio/InteractiveQuestionFlow";
import { Setup, PaneToggle } from "@/components/studio/Setup";
import type { StoreBrief, DiscoveryQuestion } from "@/lib/store-brief";
import { useMutation } from "convex/react";
import { useSearchParams } from "next/navigation";
import { api } from "../../../convex/_generated/api";
import Link from "next/link";
import {
  Loader2,
  ExternalLink,
  Globe,
  Check,
  Smartphone,
  Monitor,
  Send,
  FileCode2,
  X,
  Maximize2,
  Minimize2,
  Target,
  History,
  Plus,
  MessageSquare,
} from "lucide-react";
import { buildReactShell } from "@/lib/react-shell";
import {
  ensureWebContainerReady,
  mountReactProjectFiles,
  subscribeWebContainer,
  type WebContainerState,
} from "@/lib/webcontainer";
import {
  listConversations,
  saveConversation,
  getActiveConversationId,
  setActiveConversationId,
  type StudioConversation,
  type DiscoveryResult,
} from "@/lib/studio-storage";
import { ConversationHistoryModal } from "@/components/studio/ConversationHistoryModal";
import { AgentGenerationProgress } from "@/components/studio/AgentGenerationProgress";
import {
  SectionSelectorToolbar,
  VisualCanvasOverlay,
  type StoreSection,
} from "@/components/studio/SectionInspector";

interface ReactFile {
  path: string;
  content: string;
}

interface ReactMeta {
  storeName: string;
  slug: string;
  whatsapp: string;
  city: string;
}

interface ReactVariant {
  id: string;
  label: string;
  description: string;
  files: ReactFile[];
  meta: ReactMeta;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

export default function ReactStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#08080A] text-white flex items-center justify-center">
          <Loader2 className="h-8 w-8 text-zinc-400 animate-spin" />
        </div>
      }
    >
      <ReactStudio />
    </Suspense>
  );
}

function ReactStudio() {
  const searchParams = useSearchParams();
  const landingPrompt = searchParams.get("prompt") || "";

  const [step, setStep] = useState<"questions" | "workspace">("questions");
  const [landingInput, setLandingInput] = useState(landingPrompt);

  const [discovery, setDiscovery] = useState<DiscoveryResult | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [variants, setVariants] = useState<ReactVariant[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSection, setSelectedSection] = useState<StoreSection | null>(null);
  const [isInspectorMode, setIsInspectorMode] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">("desktop");
  const [previewFull, setPreviewFull] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPreviewReady, setIsPreviewReady] = useState(false);
  const [isSwitchingVariant, setIsSwitchingVariant] = useState(false);
  const lastMountedKeyRef = useRef<string | null>(null);

  const [chatInput, setChatInput] = useState("");
  const chatInputRef = useRef<HTMLTextAreaElement>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [viewedFile, setViewedFile] = useState<ReactFile | null>(null);
  const isDev = searchParams.get("dev") === "true";
  const [showFiles, setShowFiles] = useState(false);
  const [wcState, setWcState] = useState<WebContainerState>({
    phase: "idle",
    previewUrl: null,
    error: null,
    lastPreviewError: null,
  });
  const previewEndRef = useRef<HTMLDivElement>(null);

  // ── GESTION DE L'HISTORIQUE DES CONVERSATIONS & PROJETS ────────────────
  const [conversations, setConversations] = useState<StudioConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>(() => `conv-${Date.now()}`);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const convCreatedAtRef = useRef<number>(Date.now());
  const initialLoadDoneRef = useRef(false);

  const loadConversationState = (conv: StudioConversation) => {
    setActiveConvId(conv.id);
    setActiveConversationId(conv.id);
    convCreatedAtRef.current = conv.createdAt || Date.now();
    setStep(conv.step || (conv.variants?.length ? "workspace" : "questions"));
    setAnswers(conv.answers || {});
    setDiscovery(conv.discovery || null);
    setVariants(conv.variants || []);
    setActiveIdx(conv.activeIdx || 0);
    setMessages(conv.messages || []);
    setPublishedSlug(conv.publishedSlug || null);
    setSelectedSection(null);
    if (conv.initialPrompt) {
      setLandingInput(conv.initialPrompt);
    }
  };

  const handleStartNewConversation = () => {
    const newId = `conv-${Date.now()}`;
    setActiveConvId(newId);
    setActiveConversationId(newId);
    convCreatedAtRef.current = Date.now();
    setStep("questions");
    setLandingInput("");
    setDiscovery(null);
    setAnswers({});
    setVariants([]);
    setActiveIdx(0);
    setMessages([]);
    setPublishedSlug(null);
    setSelectedSection(null);
    setIsPreviewReady(false);
  };

  // Chargement initial des conversations sauvegardées
  useEffect(() => {
    const list = listConversations();
    setConversations(list);

    if (initialLoadDoneRef.current) return;
    initialLoadDoneRef.current = true;

    // Si landingPrompt est spécifié dans l'URL, l'utilisateur démarre une nouvelle session
    if (landingPrompt) {
      const newId = `conv-${Date.now()}`;
      setActiveConvId(newId);
      setActiveConversationId(newId);
      convCreatedAtRef.current = Date.now();
      return;
    }

    // Sinon, restaurer la dernière conversation active
    const savedActiveId = getActiveConversationId();
    const targetConv = (savedActiveId && list.find((c) => c.id === savedActiveId)) || list[0];
    if (targetConv) {
      loadConversationState(targetConv);
    }
  }, [landingPrompt]);

  const saveStoreReactMutation = useMutation(api.stores.saveStoreReact);

  const active = variants[activeIdx];

  const effectivePrompt = landingInput;

  // Auto-sauvegarde de la conversation et de l'état du projet à chaque mise à jour
  useEffect(() => {
    if (!initialLoadDoneRef.current) return;
    if (!effectivePrompt && variants.length === 0 && messages.length === 0) return;

    const convTitle =
      answers["name"] ||
      active?.meta.storeName ||
      (effectivePrompt ? (effectivePrompt.length > 35 ? effectivePrompt.slice(0, 35) + "…" : effectivePrompt) : "Boutique en cours");

    const conv: StudioConversation = {
      id: activeConvId,
      title: convTitle,
      createdAt: convCreatedAtRef.current,
      updatedAt: Date.now(),
      initialPrompt: effectivePrompt,
      step,
      answers,
      discovery,
      messages,
      variants,
      activeIdx,
      publishedSlug,
    };
    saveConversation(conv);
    setConversations(listConversations());
  }, [
    activeConvId,
    effectivePrompt,
    step,
    answers,
    discovery,
    messages,
    variants,
    activeIdx,
    publishedSlug,
    active?.meta.storeName,
  ]);

  // Démarre le Singleton WebContainer (Vite + React) en tâche de fond dès l'arrivée sur le studio
  useEffect(() => {
    if (step !== "workspace") return;
    const unsub = subscribeWebContainer((state) => setWcState(state));
    ensureWebContainerReady().catch((err) => {
      console.warn("[WebContainer] Fallback sur shell Babel:", err);
    });
    return unsub;
  }, [step]);

  // Synchronise les fichiers de la variante active dans le WebContainer si pas déjà montée
  useEffect(() => {
    if (!active?.files?.length) {
      setIsPreviewReady(false);
      return;
    }
    const variantKey = `${active.id}-${active.files.reduce((n, f) => n + f.content.length, 0)}`;
    if (lastMountedKeyRef.current === variantKey) return;
    lastMountedKeyRef.current = variantKey;

    let cancelled = false;
    mountReactProjectFiles(active.files)
      .then(() => {
        if (!cancelled) {
          setTimeout(() => {
            if (!cancelled) setIsPreviewReady(true);
          }, 350);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setIsPreviewReady(true);
          console.warn("[WebContainer] Erreur écriture fichiers:", err);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeIdx, active]);

  // Mode plein écran de l'aperçu : Échap pour sortir
  useEffect(() => {
    if (!previewFull) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewFull(false);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [previewFull]);

  const [editing, setEditing] = useState(false);
  const [publishError, setPublishError] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const generate = async (brief: StoreBrief, questions: DiscoveryQuestion[]) => {
    if (isGenerating) return;
    const effectivePrompt = brief.prompt;
    const input = Object.fromEntries(brief.answers.map(a => [a.id, a.answer]));
    const notes = brief.answers.filter(a => a.answer).map(a => a.question + " " + a.answer).join("\n");
    const nameAnswer = input.name;
    const cityAnswer = input.city;
    const waAnswer = input.whatsapp?.replace(/\D/g, "");
    setLandingInput(effectivePrompt);
    setStep("workspace");
    setEditing(false);
    setIsGenerating(true);
    setPublishError(false);
    setAnswers(input);
    setDiscovery({ understanding: brief.understanding, questions });
    setIsPreviewReady(false);
    const seededMsgs: ChatMessage[] = [{ id: "u0", role: "user", text: effectivePrompt }];
    if (notes) seededMsgs.push({ id: "a-brief", role: "assistant", text: `Merci ! Je conçois votre boutique sur-mesure à partir de vos réponses :\n${notes}` });
    setMessages(seededMsgs);

    try {
      const res = await fetch("/api/generate-react-variants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: effectivePrompt,
          notes: notes || undefined,
          storeName: nameAnswer || undefined,
          whatsapp: waAnswer?.replace(/\D/g, "") || undefined,
          city: cityAnswer || undefined,
        }),
      });
      const data = await res.json();
      if (!data.success || !data.variants?.length) throw new Error(data.error || data.failed?.join(" ; ") || "Génération échouée");

      const slugCount: Record<string, number> = {};
      const withSlugs: ReactVariant[] = data.variants.map((v: ReactVariant) => {
        const base = v.meta.slug;
        slugCount[base] = (slugCount[base] || 0) + 1;
        const suffix = ["a", "b", "c"][slugCount[base] - 1] || String(slugCount[base]);
        return { ...v, meta: { ...v.meta, slug: slugCount[base] === 1 ? base : `${base}-${suffix}` } };
      });

      // Étape finale : on compile et monte l'arborescence dans WebContainer AVANT de quitter le mode chargement
      const firstVariant = withSlugs[0];
      if (firstVariant?.files?.length) {
        const key = `${firstVariant.id}-${firstVariant.files.reduce((n: number, f: ReactFile) => n + f.content.length, 0)}`;
        lastMountedKeyRef.current = key;
        try {
          await mountReactProjectFiles(firstVariant.files);
          // Stabilisation Vite HMR pour s'assurer que Vite a compilé main.jsx
          await new Promise((r) => setTimeout(r, 450));
        } catch (mErr) {
          console.warn("[WebContainer] Montage variante 0:", mErr);
        }
      }

      setVariants(withSlugs);
      setActiveIdx(0);
      setIsPreviewReady(true);
      setMessages((prev) => [
        ...prev,
        {
          id: "a0",
          role: "assistant",
          text: `✨ Votre boutique sur-mesure est prête et interactive ! Vous pouvez cibler une section ci-dessus (Hero, Catalogue, Avis...) pour la modifier avec précision, ou m'écrire vos souhaits d'ajustement.`,
        },
      ]);
      setTimeout(() => previewEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: "assistant", text: `⚠️ ${err instanceof Error ? err.message : "Erreur"}` },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const switchVariant = async (targetIdx: number) => {
    if (targetIdx === activeIdx || isSwitchingVariant || isGenerating) return;
    const target = variants[targetIdx];
    if (!target) return;
    setIsSwitchingVariant(true);
    setActiveIdx(targetIdx);
    const key = `${target.id}-${target.files.reduce((n, f) => n + f.content.length, 0)}`;
    lastMountedKeyRef.current = key;
    try {
      await mountReactProjectFiles(target.files);
      await new Promise((r) => setTimeout(r, 350));
    } catch (err) {
      console.warn("[WebContainer] Erreur changement variante:", err);
    } finally {
      setIsSwitchingVariant(false);
    }
  };

  const sendEdit = async (customInstruction?: string, sectionOverride?: StoreSection | null) => {
    const instruction = (customInstruction || chatInput).trim();
    const targetSectionObj = sectionOverride !== undefined ? sectionOverride : selectedSection;
    if (!instruction || !active || isGenerating) return;
    if (!customInstruction) setChatInput("");

    const userMsgText = targetSectionObj
      ? `[Section : ${targetSectionObj.shortLabel}]\n${instruction}`
      : instruction;

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text: userMsgText }]);
    setIsGenerating(true);
    setIsPreviewReady(false);
    try {
      const res = await fetch("/api/edit-react", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files: active.files,
          meta: active.meta,
          instruction,
          targetSection: targetSectionObj?.name,
        }),
      });
      const data = await res.json();
      if (!data.success || !data.files?.length) throw new Error(data.error || "Échec modification");
      const newFiles: ReactFile[] = data.files;
      const newMeta: ReactMeta = data.meta;
      const updatedPaths: string[] = Array.isArray(data.updatedPaths) ? data.updatedPaths : [];

      const key = `${active.id}-${newFiles.reduce((n: number, f: ReactFile) => n + f.content.length, 0)}`;
      lastMountedKeyRef.current = key;
      try {
        await mountReactProjectFiles(newFiles);
        await new Promise((r) => setTimeout(r, 400));
      } catch (mErr) {
        console.warn("[WebContainer] Erreur montage après édition:", mErr);
      }

      setVariants((prev) =>
        prev.map((v, i) =>
          i === activeIdx ? { ...v, files: newFiles, meta: { ...v.meta, ...newMeta, slug: v.meta.slug } } : v
        )
      );
      setIsPreviewReady(true);
      const sectionLabel = targetSectionObj ? ` sur "${targetSectionObj.shortLabel}"` : "";
      const updatedLabel = updatedPaths.length ? ` (${updatedPaths.join(", ")})` : "";
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: `✅ Modification appliquée avec succès${sectionLabel}${updatedLabel} ! Votre boutique a été actualisée en direct.`,
        },
      ]);
      setTimeout(() => previewEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err) {
      setIsPreviewReady(true);
      setMessages((prev) => [...prev, { id: `e-${Date.now()}`, role: "assistant", text: `⚠️ ${err instanceof Error ? err.message : "Erreur"}` }]);
    } finally {
      setIsGenerating(false);
    }
  };

  const publish = async () => {
    if (!active || publishing) return;
    setPublishing(true);
    setPublishError(false);
    setPublishedSlug(null);
    try {
      await saveStoreReactMutation({
        slug: active.meta.slug,
        storeName: active.meta.storeName,
        whatsappNumber: active.meta.whatsapp,
        phone: `+${active.meta.whatsapp}`,
        city: active.meta.city,
        reactFiles: JSON.stringify(active.files),
      });
      setPublishedSlug(active.meta.slug);
    } catch (err) {
      console.error("Publication Convex:", err);
      setPublishError(true);
    } finally {
      setPublishing(false);
    }
  };

  // ── ÉCRAN QUESTIONS ───────────────────────────────────────────────────
  if (step === "questions") {
    return (
      <Setup title="Studio React" tools={conversations.length > 0 && <button onClick={() => setIsHistoryOpen(true)} aria-label="Historique" className="grid place-items-center"><History size={20}/></button>}>
        <InteractiveQuestionFlow key={activeConvId} prompt={landingInput} onComplete={generate}/>
        <ConversationHistoryModal
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          conversations={conversations}
          activeConversationId={activeConvId}
          onSelectConversation={loadConversationState}
          onNewConversation={handleStartNewConversation}
          onRefreshList={() => setConversations(listConversations())}
        />
      </Setup>
    );
  }

  return (
    <div className="h-dvh bg-[#09090b] text-white flex flex-col overflow-hidden">
      <div className="codebar border-b border-zinc-800/80 px-4 py-2.5 flex items-center justify-between gap-3 shrink-0 bg-[#0C0C0F]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-8 w-8 rounded-lg bg-zinc-800 border border-zinc-700/80 flex items-center justify-center font-bold text-zinc-100 text-sm shrink-0 shadow-sm">
            S
          </span>
          <div className="min-w-0 mr-1">
            <p className="text-sm font-semibold truncate text-zinc-100">{active?.meta.storeName || "Boutique en création…"}</p>
            <p className="text-[10px] text-zinc-400 font-medium truncate">{active ? `Aperçu en direct — ${active.label}` : "Design sur-mesure"}</p>
          </div>

          <button
            type="button"
            onClick={() => setIsHistoryOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-medium transition cursor-pointer shrink-0"
            title="Historique des conversations et boutiques"
          >
            <History className="h-3.5 w-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Historique</span>
            {conversations.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-zinc-800 text-[10px] font-mono text-zinc-300">
                {conversations.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleStartNewConversation}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-medium transition cursor-pointer shrink-0"
            title="Démarrer une nouvelle boutique"
          >
            <Plus className="h-3.5 w-3.5 text-zinc-400" />
            <span className="hidden md:inline">Nouveau</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          {wcState.phase !== "ready" && (
            <span
              className={`status hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-medium ${
                wcState.phase === "error"
                  ? "border-amber-500/25 bg-amber-500/10 text-amber-300"
                  : "border-zinc-800 bg-zinc-900 text-zinc-300"
              }`}
              title={wcState.error || undefined}
            >
              {wcState.phase !== "error" && <Loader2 className="h-3 w-3 animate-spin" />}
              {wcState.phase === "idle" && "Initialisation…"}
              {wcState.phase === "booting" && "Démarrage du moteur…"}
              {wcState.phase === "installing" && "Installation des packages…"}
              {wcState.phase === "starting" && "Compilation Vite…"}
              {wcState.phase === "error" && "Aperçu Babel (moteur indisponible)"}
            </span>
          )}
          {isDev && active && (
            <button
              onClick={() => setShowFiles(!showFiles)}
              className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition"
              title={showFiles ? "Masquer le code" : "Afficher le code (Mode Développeur)"}
            >
              <FileCode2 className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => setDeviceMode(deviceMode === "desktop" ? "mobile" : "desktop")}
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition"
            title={deviceMode === "desktop" ? "Vue mobile" : "Vue ordinateur"}
          >
            {deviceMode === "desktop" ? <Smartphone className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setPreviewFull(true)}
            disabled={!active}
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition disabled:opacity-40"
            title="Aperçu en plein écran"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          <button
            onClick={publish}
            disabled={publishing || isGenerating || !active}
            className="publish inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white transition shadow-sm"
          >
            <Globe className="h-3.5 w-3.5" /> Publier
          </button>
        </div>
      </div>

      {publishError && <p role="alert" className="notice">Publication non confirmée. Veuillez réessayer.</p>}
      <PaneToggle editing={editing} change={setEditing}/>
      <div className="flex-1 flex min-h-0">
        {/* Chat latéral : TOUTES les demandes se font ici */}
        <div className={`w-full lg:w-80 border-r border-zinc-800/80 flex flex-col shrink-0 ${editing ? "flex" : "max-lg:hidden"} bg-[#0C0C0F]`}>
          {/* Header compact du chat avec boutons d'historique */}
          <div className="px-3.5 py-2.5 border-b border-zinc-800/80 bg-[#0B0B0E] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <MessageSquare className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <span className="text-xs font-semibold text-zinc-200 truncate">
                {active?.meta.storeName || "Discussion & Édition"}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setIsHistoryOpen(true)}
                className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                title="Historique des conversations"
              >
                <History className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleStartNewConversation}
                className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                title="Nouvelle conversation / boutique"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`text-xs leading-relaxed rounded-xl px-3.5 py-2.5 whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-zinc-800 text-zinc-100 border border-zinc-700/60"
                    : "bg-zinc-900/80 text-zinc-300 border border-zinc-800"
                }`}
              >
                {m.text}
              </div>
            ))}
            {isGenerating && (
              <div className="flex items-center gap-2 text-xs text-zinc-400 px-2 py-1 bg-zinc-900/50 rounded-lg border border-zinc-850">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-300" /> L&apos;IA applique la modification…
              </div>
            )}
          </div>

          <div className="p-3 border-t border-zinc-800/80 bg-[#0E0E12] space-y-2">
            {/* Si une section est ciblée : badge + suggestions de prompts en 1 clic */}
            {selectedSection && (
              <div className="space-y-1.5 animate-in fade-in duration-150">
                <div className="flex items-center justify-between px-2.5 py-1 rounded-md bg-zinc-850 border border-zinc-750 text-xs text-zinc-200">
                  <span className="inline-flex items-center gap-1.5 truncate font-medium">
                    <Target className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                    <span className="truncate">Cible : <strong className="text-white">{selectedSection.name}</strong></span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedSection(null)}
                    className="p-0.5 rounded hover:bg-zinc-700 text-zinc-400 hover:text-white transition"
                    title="Désélectionner"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                {selectedSection.quickPrompts?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {selectedSection.quickPrompts.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          setChatInput(p);
                          chatInputRef.current?.focus();
                        }}
                        className="text-[10px] px-2 py-0.5 rounded bg-zinc-850 hover:bg-zinc-750 text-zinc-400 hover:text-zinc-200 border border-zinc-800 hover:border-zinc-700 transition cursor-pointer text-left"
                      >
                        + {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-end gap-2">
              <textarea
                ref={chatInputRef}
                rows={2}
                placeholder={selectedSection ? `Instruction pour "${selectedSection.shortLabel}"…` : "Demandez une modification… (ex : fond sombre, bouton vert)"}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendEdit();
                  }
                }}
                className="flex-1 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 focus:border-zinc-500 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none transition"
              />
              <button
                onClick={() => sendEdit()}
                disabled={isGenerating || !chatInput.trim()}
                className="h-8 w-8 rounded-lg bg-white hover:bg-zinc-200 disabled:opacity-30 text-zinc-950 flex items-center justify-center shrink-0 transition cursor-pointer shadow-sm"
                title="Envoyer la demande"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Arborescence fichiers (Mode développeur uniquement) */}
        {isDev && active && showFiles && (
          <div className="w-60 border-r border-white/10 flex flex-col shrink-0 bg-[#0C0C10] max-lg:hidden">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 px-3 py-2.5 border-b border-white/10">
              Projet React — {active.files.length} fichiers
            </p>
            <div className="flex-1 overflow-y-auto py-1">
              {active.files.map((f) => (
                <button
                  key={f.path}
                  onClick={() => setViewedFile(f)}
                  className={`w-full text-left px-3 py-1.5 text-[11px] font-mono truncate hover:bg-white/5 transition inline-flex items-center gap-1.5 ${
                    viewedFile?.path === f.path ? "text-zinc-100 bg-zinc-800/80 font-medium" : "text-zinc-400"
                  }`}
                >
                  <FileCode2 className="h-3 w-3 shrink-0" />
                  {f.path.replace("src/", "")}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Côté droit : Affichage du site & sélection d'éléments uniquement */}
        <div className={`flex-1 flex flex-col items-center justify-start overflow-y-auto bg-[#0B0B0E] p-3 sm:p-5 min-w-0 ${editing ? "max-lg:hidden" : ""}`}>
          {variants.length > 1 && <div className="flex flex-wrap gap-2">
            {variants.map((variant, i) => <button key={variant.id} className="min-h-11 px-4 aria-pressed:bg-blue-700 rounded-lg" aria-pressed={i === activeIdx} onClick={() => switchVariant(i)}>{variant.label}</button>)}
          </div>}
          {/* Barre de sélection d'éléments ultra-épurée */}
          {active && !isGenerating && (
            <SectionSelectorToolbar
              selectedSection={selectedSection}
              onSelectSection={(sec) => {
                setSelectedSection(sec);
                if (sec) setEditing(true);
                if (sec) setTimeout(() => chatInputRef.current?.focus(), 80);
              }}
              isInspectorMode={isInspectorMode}
              onToggleInspectorMode={() => setIsInspectorMode((prev) => !prev)}
            />
          )}

          {publishedSlug && active?.meta.slug === publishedSlug && (
            <div className="w-full max-w-5xl mb-2 flex items-center justify-between bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-3 py-1.5 text-xs">
              <span className="text-[11px] text-emerald-300 inline-flex items-center gap-1.5 font-medium">
                <Check className="h-3.5 w-3.5" /> Boutique publiée sur /store/{publishedSlug}
              </span>
              <Link
                href={`/store/${publishedSlug}`}
                target="_blank"
                className="text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1"
              >
                Ouvrir <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          )}

          {isGenerating && (
            <div className="w-full max-w-xl my-8">
              <AgentGenerationProgress
                prompt={effectivePrompt}
                storeName={answers["name"] || active?.meta.storeName}
              />
            </div>
          )}

          {!isGenerating && isSwitchingVariant && (
            <div className="w-full max-w-md bg-[#121215] border border-zinc-800 rounded-2xl p-8 my-8 text-center space-y-3">
              <Loader2 className="h-6 w-6 text-zinc-300 animate-spin mx-auto" />
              <p className="text-sm font-semibold text-zinc-100">Chargement de la {active?.label || "boutique"}…</p>
              <p className="text-xs text-zinc-400">Compilation et synchronisation de l&apos;arborescence</p>
            </div>
          )}

          {!isGenerating && !isSwitchingVariant && !isPreviewReady && active ? (
            <div className="w-full max-w-md bg-[#121215] border border-zinc-800 rounded-2xl p-8 my-8 text-center space-y-3">
              <Loader2 className="h-6 w-6 text-zinc-300 animate-spin mx-auto" />
              <p className="text-sm font-semibold text-zinc-100">Finalisation de l&apos;aperçu…</p>
              <p className="text-xs text-zinc-400">Compilation du projet React dans WebContainer</p>
            </div>
          ) : null}

          {!isGenerating && !isSwitchingVariant && isPreviewReady && active ? (
            <>
              {/* Bandeau d'état sobre */}
              <div className="w-full max-w-5xl mb-2 px-3 py-1.5 bg-zinc-900/60 border border-zinc-800/80 rounded-lg flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-zinc-300 font-medium truncate text-[11px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="truncate">{active.meta.storeName} ({answers["style"] || "Sur-mesure"})</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-zinc-400 shrink-0">
                  <span>WhatsApp direct</span>
                  <span>•</span>
                  <span>Wave / OM</span>
                </div>
              </div>

              {/* Aperçu du site en grand format */}
              <div
                className={
                  previewFull
                    ? "fixed inset-0 z-[60] bg-[#09090b] flex flex-col"
                    : "rounded-xl overflow-hidden shadow-2xl border border-zinc-800/80 bg-white transition-all relative w-full max-w-5xl grow flex flex-col min-h-[560px]"
                }
                style={
                  previewFull
                    ? undefined
                    : deviceMode === "mobile"
                      ? { width: "min(390px, 100%)", height: 720 }
                      : { width: "100%", maxWidth: 1100, height: "80vh" }
                }
              >
                {/* Visual Canvas Overlay en mode inspecteur direct */}
                <VisualCanvasOverlay
                  isInspectorMode={isInspectorMode}
                  selectedSection={selectedSection}
                  onSelectSection={(sec) => {
                    setSelectedSection(sec);
                    setEditing(true);
                    setPreviewFull(false);
                    setTimeout(() => chatInputRef.current?.focus(), 80);
                  }}
                  onClose={() => setIsInspectorMode(false)}
                />

                {wcState.phase === "ready" && wcState.previewUrl ? (
                  <iframe
                    title={`Aperçu WebContainer ${active.label}`}
                    src={wcState.previewUrl}
                    allow="cross-origin-isolated; fullscreen"
                    allowFullScreen
                    className="w-full h-full grow border-0 bg-white"
                  />
                ) : (
                  <iframe
                    key={`${activeIdx}-${active.files.reduce((n, f) => n + f.content.length, 0)}`}
                    title={`Aperçu ${active.label}`}
                    srcDoc={buildReactShell(active.files)}
                    sandbox="allow-scripts allow-popups allow-forms allow-modals"
                    allowFullScreen
                    className="w-full h-full grow bg-white"
                  />
                )}
              </div>

              {previewFull && (
                <>
                  <div className="fixed top-4 left-4 z-[70] inline-flex items-center gap-2 rounded-full bg-black/70 backdrop-blur px-3 py-1.5 text-[11px] font-semibold text-white border border-white/15">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Variante {active.id} — {active.label}
                  </div>
                  <button
                    onClick={() => setPreviewFull(false)}
                    className="fixed top-4 right-4 z-[70] inline-flex items-center gap-2 rounded-full bg-white text-black px-4 py-2 text-xs font-bold shadow-xl hover:bg-slate-200 transition"
                  >
                    <Minimize2 className="h-4 w-4" /> Quitter
                  </button>
                </>
              )}

              <p className={previewFull ? "hidden" : "mt-3 text-[11px] text-slate-400 text-center font-medium"}>
                Boutique interactive en direct — Variante {active.id} : {active.label}
              </p>
              {!previewFull && wcState.lastPreviewError && (
                <p className="mt-2 max-w-xl text-[10px] text-amber-400/90 text-center font-mono line-clamp-2">
                  Vite : {wcState.lastPreviewError}
                </p>
              )}
              <div ref={previewEndRef} />
            </>
          ) : !isGenerating && !isSwitchingVariant && !active ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
              <p className="text-sm text-slate-400">Une erreur est survenue pendant la génération.</p>
              <button className="min-h-11 rounded-xl bg-blue-600 px-4" onClick={() => setStep("questions")}>Revoir mon projet</button>
              <Link className="py-3 underline" href={`/studio?prompt=${encodeURIComponent(landingInput)}`}>Essayer le studio guidé</Link>
            </div>
          ) : null}
        </div>
      </div>

      {/* Drawer code */}
      {viewedFile && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setViewedFile(null)}>
          <div className="bg-[#101014] border border-white/15 rounded-2xl w-full max-w-3xl max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <p className="text-xs font-mono text-zinc-200">{viewedFile.path}</p>
              <button onClick={() => setViewedFile(null)} className="p-1.5 rounded-lg hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <pre className="flex-1 overflow-auto p-4 text-[11px] font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
              {viewedFile.content}
            </pre>
          </div>
        </div>
      )}
      {/* Historique des conversations et boutiques */}
      <ConversationHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        conversations={conversations}
        activeConversationId={activeConvId}
        onSelectConversation={loadConversationState}
        onNewConversation={handleStartNewConversation}
        onRefreshList={() => setConversations(listConversations())}
      />
    </div>
  );
}
