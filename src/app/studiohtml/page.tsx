"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { InteractiveQuestionFlow } from "@/components/studio/InteractiveQuestionFlow";
import { Setup, PaneToggle } from "@/components/studio/Setup";
import type { StoreBrief } from "@/lib/store-brief";
import { useMutation } from "convex/react";
import { useSearchParams } from "next/navigation";
import { api } from "../../../convex/_generated/api";
import Link from "next/link";
import {
  Sparkles,
  Loader2,
  ExternalLink,
  Globe,
  Check,
  Smartphone,
  Monitor,
  Send,
  Layers,
} from "lucide-react";

interface HtmlMeta {
  storeName: string;
  slug: string;
  whatsapp: string;
  city: string;
}

interface HtmlVariant {
  id: string;
  label: string;
  description: string;
  html: string;
  meta: HtmlMeta;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const TIMELINE_STEPS = [
  "Analyse du brief commerçant",
  "3 directions artistiques en parallèle",
  "Structure des sections & contenu",
  "Écriture du code HTML sur-mesure",
  "Responsive & finitions",
];

export default function HtmlStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#08080A] text-white flex items-center justify-center">
          <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
        </div>
      }
    >
      <HtmlStudio />
    </Suspense>
  );
}

function HtmlStudio() {
  const searchParams = useSearchParams();
  const landingPrompt = searchParams.get("prompt") || "";

  const [step, setStep] = useState<"questions" | "workspace">("questions");
  const [landingInput, setLandingInput] = useState(landingPrompt);

  // Variantes / workspace
  const [variants, setVariants] = useState<HtmlVariant[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">("desktop");
  const [isGenerating, setIsGenerating] = useState(false);
  const [timelineStep, setTimelineStep] = useState(-1);

  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const previewEndRef = useRef<HTMLDivElement>(null);

  const saveStoreHtmlMutation = useMutation(api.stores.saveStoreHtml);

  const active = variants[activeIdx];

  // Timeline de génération : les étapes défilent pendant la génération
  useEffect(() => {
    if (step !== "workspace") return;
    const timer = setInterval(() => {
      setTimelineStep((prev) => {
        if (!isGenerating) return TIMELINE_STEPS.length; // terminé
        return Math.min(prev + 1, TIMELINE_STEPS.length - 1);
      });
    }, 9000);
    return () => clearInterval(timer);
  }, [step, isGenerating]);

  const [editing, setEditing] = useState(false);
  const [publishError, setPublishError] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const generate = async (brief: StoreBrief) => {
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
    setTimelineStep(0);
    const seededMsgs: ChatMessage[] = [{ id: "u0", role: "user", text: effectivePrompt }];
    if (notes) seededMsgs.push({ id: "a-brief", role: "assistant", text: `Merci ! Je code le site à partir de vos réponses :\n${notes}` });
    setMessages(seededMsgs);

    try {
      const res = await fetch("/api/generate-html-variants", {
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

      // Slugs uniques entre variantes ex. /store/dody-a, /store/dody-b
      const slugCount: Record<string, number> = {};
      const withSlugs: HtmlVariant[] = data.variants.map((v: HtmlVariant) => {
        const base = v.meta.slug;
        slugCount[base] = (slugCount[base] || 0) + 1;
        const suffix = ["a", "b", "c"][slugCount[base] - 1] || String(slugCount[base]);
        return { ...v, meta: { ...v.meta, slug: slugCount[base] === 1 ? base : `${base}-${suffix}` } };
      });

      setVariants(withSlugs);
      setActiveIdx(0);
      setMessages((prev) => [
        ...prev,
        {
          id: "a0",
          role: "assistant",
          text: `✨ ${withSlugs.length} designs différents prêts ! Comparez les variantes ci-dessus (A / B / C), sélectionnez votre préférée, puis décrivez ici toute modification : couleurs, sections, textes, produits, photos…${data.failed?.length ? `\n\n(${data.failed.length} variante(s) n'ont pas abouti.)` : ""}`,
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
      setTimelineStep(TIMELINE_STEPS.length);
    }
  };

  const sendEdit = async () => {
    const instruction = chatInput.trim();
    if (!instruction || !active || isGenerating) return;
    setChatInput("");
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text: instruction }]);
    setIsGenerating(true);
    try {
      const res = await fetch("/api/edit-html", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: active.html, instruction }),
      });
      const data = await res.json();
      if (!data.success || !data.html) throw new Error(data.error || "Échec modification");
      const newHtml: string = data.html;
      const newMeta: HtmlMeta = data.meta;
      setVariants((prev) =>
        prev.map((v, i) =>
          i === activeIdx ? { ...v, html: newHtml, meta: { ...v.meta, ...newMeta, slug: v.meta.slug } } : v
        )
      );
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "assistant", text: "✅ Modification appliquée à la variante active, l'aperçu est à jour." }]);
      setTimeout(() => previewEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err) {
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
      await saveStoreHtmlMutation({
        slug: active.meta.slug,
        storeName: active.meta.storeName,
        whatsappNumber: active.meta.whatsapp,
        phone: `+${active.meta.whatsapp}`,
        city: active.meta.city,
        html: active.html,
      });
      setPublishedSlug(active.meta.slug);
    } catch (err) {
      console.error("Publication Convex:", err);
      setPublishError(true);
    } finally {
      setPublishing(false);
    }
  };

  // ── ÉCRAN QUESTIONS DE DÉCOUVERTE ─────────────────────────────────────
  if (step === "questions") {
    return (
      <Setup title="Studio HTML">
        <InteractiveQuestionFlow prompt={landingInput} onComplete={generate}/>
      </Setup>
    );
  }

  return (
    <div className="h-dvh bg-[#08080A] text-white flex flex-col overflow-hidden">
      <div className="codebar border-b border-white/10 px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center font-black shrink-0">S</span>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">{active?.meta.storeName || "Génération en cours…"}</p>
            <p className="text-[10px] text-slate-500 font-mono truncate">{active ? `/store/${active.meta.slug}` : "code sur-mesure"}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDeviceMode(deviceMode === "desktop" ? "mobile" : "desktop")}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition"
            title={deviceMode === "desktop" ? "Vue mobile" : "Vue desktop"}
          >
            {deviceMode === "desktop" ? <Smartphone className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
          </button>
          <button
            onClick={publish}
            disabled={publishing || isGenerating || !active}
            className="publish inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-bold transition"
          >
            <Globe className="h-3.5 w-3.5" /> Publier
          </button>
        </div>
      </div>

      {publishError && <p role="alert" className="notice">Publication non confirmée. Veuillez réessayer.</p>}
      <PaneToggle editing={editing} change={setEditing}/>
      <div className="flex-1 flex min-h-0">
        {/* Chat */}
        <div className={`w-full lg:w-72 border-r border-white/10 flex flex-col shrink-0 ${editing ? "flex" : "max-lg:hidden"}`}>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`text-xs leading-relaxed rounded-xl px-3 py-2.5 whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-blue-600/20 border border-blue-500/30 text-blue-100"
                    : "bg-white/5 border border-white/10 text-slate-200"
                }`}
              >
                {m.text}
              </div>
            ))}
            {isGenerating && (
              <div className="flex items-center gap-2 text-xs text-blue-300 px-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> L&apos;IA travaille…
              </div>
            )}
          </div>
          <div className="p-3 border-t border-white/10">
            <div className="flex items-end gap-2">
              <textarea
                rows={1}
                placeholder="Modifie le site… (ex : hero plus sombre)"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendEdit();
                  }
                }}
                className="flex-1 rounded-xl bg-black/40 border border-white/10 px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none max-h-28"
              />
              <button
                onClick={sendEdit}
                disabled={isGenerating || !chatInput.trim()}
                className="h-9 w-9 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 flex items-center justify-center shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Variantes + timeline + aperçu */}
        <div className={`flex-1 flex flex-col items-center justify-start overflow-y-auto bg-[#0C0C10] p-4 sm:p-6 min-w-0 ${editing ? "max-lg:hidden" : ""}`}>
          {variants.length > 1 && (
            <div className="w-full max-w-5xl flex flex-wrap gap-2 justify-center mb-4">
              {variants.map((v, i) => (
                <button
                  key={v.id}
                  onClick={() => setActiveIdx(i)}
                  title={v.description}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition inline-flex items-center gap-2 ${
                    i === activeIdx
                      ? "bg-blue-500/20 border-blue-500/50 text-blue-100"
                      : "bg-white/5 border-white/10 text-slate-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  {v.id} — {v.label}
                </button>
              ))}
            </div>
          )}

          {publishedSlug && active?.meta.slug === publishedSlug && (
            <div className="w-full max-w-5xl mb-3 flex items-center justify-between bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-2">
              <span className="text-[11px] text-emerald-300 inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" /> Boutique publiée sur /store/{publishedSlug}
              </span>
              <Link
                href={`/store/${publishedSlug}`}
                target="_blank"
                className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1"
              >
                Ouvrir <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          )}

          {/* Timeline de génération */}
          {isGenerating && (
            <div className="w-full max-w-md bg-[#101014] border border-white/10 rounded-2xl p-5 my-8 space-y-3">
              <p className="text-sm font-bold inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-400" /> Création de vos designs…
              </p>
              {TIMELINE_STEPS.map((label, i) => {
                const done = timelineStep > i;
                const current = timelineStep === i;
                return (
                  <div key={label} className="flex items-center gap-3 text-xs">
                    <span
                      className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${
                        done
                          ? "bg-emerald-500/20 text-emerald-400"
                          : current
                            ? "bg-blue-500/20 text-blue-300"
                            : "bg-white/5 text-slate-600"
                      }`}
                    >
                      {done ? (
                        <Check className="h-3 w-3" />
                      ) : current ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        i + 1
                      )}
                    </span>
                    <span className={done ? "text-slate-300" : current ? "text-blue-200 font-semibold" : "text-slate-600"}>
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {!isGenerating && active ? (
            <>
              <div
                className="rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-white transition-all"
                style={deviceMode === "mobile" ? { width: "min(390px, 100%)", height: 720 } : { width: "100%", maxWidth: 1100, height: "80vh" }}
              >
                <iframe
                  key={`${activeIdx}-${active.html.length}`}
                  title={`Aperçu ${active.label}`}
                  srcDoc={active.html}
                  sandbox="allow-scripts allow-popups allow-forms"
                  className="w-full h-full grow"
                />
              </div>
              <p className="mt-3 text-[10px] text-slate-500 text-center">Aperçu interactif sécurisé (iframe sandbox) — variante {active.id} : {active.label}</p>
              <div ref={previewEndRef} />
            </>
          ) : !isGenerating ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
              <p className="text-sm text-slate-400">Une erreur est survenue pendant la génération.</p>
              <button className="min-h-11 rounded-xl bg-blue-600 px-4" onClick={() => setStep("questions")}>Revoir mon projet</button>
              <Link className="py-3 underline" href={`/studio?prompt=${encodeURIComponent(landingInput)}`}>Essayer le studio guidé</Link>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
