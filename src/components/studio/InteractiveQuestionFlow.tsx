"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import {
  ApprovalCard,
  type ApprovalCardQuestion,
  type ApprovalCardAnswers,
  type ApprovalCardMessages,
} from "@/components/agents/approval-card";

import { suggestedOptions } from "@/lib/store-brief";
import type {
  DiscoveryQuestion,
  DiscoveryResult,
  StoreBrief,
} from "@/lib/store-brief";

interface InteractiveQuestionFlowProps {
  prompt: string;
  onComplete: (brief: StoreBrief, questions: DiscoveryQuestion[]) => void;
}

type Phase = "describe" | "analyzing" | "asking" | "error";

const frenchApprovalLabels: Partial<ApprovalCardMessages> = {
  title: "Cahier des charges",
  submit: "Créer les modèles",
  nextQuestion: "Question suivante",
  previousQuestion: "Question précédente",
  customPlaceholder: "Autre précision personnalisée...",
  questionProgress: "Question {current} sur {total}",
  stepCount: "{current}/{total}",
  inputRequired: "Réponse requise",
  submitting: "Génération en cours...",
  approved: "Validé",
  answered: "Réponse enregistrée",
};

export function InteractiveQuestionFlow({
  prompt,
  onComplete,
}: InteractiveQuestionFlowProps) {
  const initialPrompt = prompt.trim();
  const [phase, setPhase] = useState<Phase>(
    initialPrompt ? "analyzing" : "describe",
  );
  const [effectivePrompt, setEffectivePrompt] = useState(initialPrompt);
  const [discovery, setDiscovery] = useState<DiscoveryResult | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<ApprovalCardAnswers>({});

  // 1. Analyse de la demande par l'IA → questions sur-mesure
  const analyze = useCallback(async (text: string) => {
    setPhase("analyzing");
    try {
      const res = await fetch("/api/clarify-store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text }),
      });
      const data = await res.json();
      if (
        !res.ok ||
        !data.success ||
        !Array.isArray(data.questions) ||
        data.questions.length === 0
      ) {
        throw new Error(data.error || "Réponse invalide");
      }
      setDiscovery({
        understanding: data.understanding,
        questions: data.questions,
      });

      const initialAnswers: ApprovalCardAnswers = {};
      data.questions.forEach((q: DiscoveryQuestion) => {
        initialAnswers[q.id] = {
          selected: suggestedOptions(q, text),
          custom: "",
        };
      });
      setAnswers(initialAnswers);
      setCurrentStep(0);
      setPhase("asking");
    } catch (err) {
      console.error("Analyse de la demande échouée:", err);
      setPhase("error");
    }
  }, []);

  useEffect(() => {
    if (!initialPrompt) return;
    let cancelled = false;
    const t = setTimeout(() => {
      if (!cancelled) analyze(initialPrompt);
    }, 50);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [initialPrompt, analyze]);

  const handleSubmit = (finalAnswers: ApprovalCardAnswers) => {
    if (!discovery) return;
    const brief: StoreBrief = {
      prompt: effectivePrompt,
      understanding: discovery.understanding,
      answers: discovery.questions.map((q) => {
        const ans = finalAnswers[q.id];
        const parts = [...(ans?.selected || [])];
        if (ans?.custom?.trim()) parts.push(ans.custom.trim());
        return {
          id: q.id,
          question: q.question,
          answer: parts.join(", "),
        };
      }),
    };
    onComplete(brief, discovery.questions);
  };

  if (phase === "describe") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (effectivePrompt.trim()) analyze(effectivePrompt.trim());
        }}
      >
        <h1>
          <label htmlFor="discovery-custom-prompt">Que vends-tu ?</label>
        </h1>
        <textarea
          id="discovery-custom-prompt"
          placeholder="Je vends des robes en wax à Dakar…"
          rows={5}
          maxLength={2000}
          required
          value={effectivePrompt}
          onChange={(e) => setEffectivePrompt(e.target.value)}
        />
        <button className="create" disabled={!effectivePrompt.trim()}>
          Continuer <ArrowRight size={20} />
        </button>
      </form>
    );
  }
  if (phase === "analyzing")
    return (
      <p role="status" className="flex gap-3 items-center">
        <Loader2 className="animate-spin" />
        Préparation des questions…
      </p>
    );
  if (phase === "error")
    return (
      <div role="alert">
        <p className="mb-4">Impossible de charger les questions.</p>
        <button className="create" onClick={() => analyze(effectivePrompt)}>
          Réessayer
        </button>
      </div>
    );
  if (!discovery) return null;

  // Convertir discovery.questions vers ApprovalCardQuestion[]
  const approvalQuestions: ApprovalCardQuestion[] = discovery.questions.map(
    (q) => ({
      id: q.id,
      title: q.question,
      required: q.required,
      description: q.why,
      multiple: q.type === "multi",
      autoAdvance: q.type === "single",
      allowCustom: true,
      customPlaceholder: q.placeholder || "Autre réponse…",
      options: q.options.map((opt) => ({
        value: opt,
        label: opt,
      })),
    }),
  );

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {currentStep === 0 && (
        <button
          type="button"
          className="flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--ember)] underline underline-offset-4"
          onClick={() => handleSubmit(answers)}
        >
          Créer sans les questions <ArrowRight size={16} />
        </button>
      )}
      <ApprovalCard
        title="Cahier des charges sur-mesure"
        questions={approvalQuestions}
        step={currentStep}
        onStepChange={setCurrentStep}
        answers={answers}
        onAnswersChange={setAnswers}
        onSubmit={handleSubmit}
        submitLabel="Créer les modèles"
        labels={frenchApprovalLabels}
        className="questions rounded-none bg-transparent p-0"
      />
    </div>
  );
}
