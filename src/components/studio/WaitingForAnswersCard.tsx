"use client";

import React, { useState } from "react";
import { ClarificationQuestion } from "@/types/store";
import { ChevronDown, ChevronUp, Check, Edit3 } from "lucide-react";

interface WaitingForAnswersCardProps {
  questions: ClarificationQuestion[];
  onAnswerChange: (questionId: string, newAnswer: string) => void;
}

export function WaitingForAnswersCard({
  questions,
  onAnswerChange,
}: WaitingForAnswersCardProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [customText, setCustomText] = useState("");

  return (
    <div className="rounded-2xl border border-[var(--line)] overflow-hidden">
      {/* CARD HEADER (SCREENSHOT 2 STYLE) */}
      <button
        type="button"
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-white/2 transition cursor-pointer border-b border-white/6"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[var(--ink)]">
            Détails de la boutique
          </span>

        </div>
        <div className="text-[var(--quiet)] hover:text-[var(--ink)] transition">
          {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </div>
      </button>

      {/* CARD BODY WITH QUESTIONS */}
      {!isCollapsed && (
        <div className="divide-y divide-[var(--line)]">
          {questions.map((q) => {
            const isEditing = activeQuestionId === q.id;

            return (
              <div key={q.id} className="p-4 sm:p-5 space-y-2 hover:bg-white/[0.015] transition">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <p className="text-xs font-medium text-[var(--quiet)]">
                      {q.question}
                    </p>
                    <p className="text-sm font-bold text-[var(--ink)]">
                      {q.currentAnswer}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isEditing) {
                        setActiveQuestionId(null);
                      } else {
                        setActiveQuestionId(q.id);
                        setCustomText("");
                      }
                    }}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[var(--quiet)] hover:text-[var(--ink)] text-xs font-medium transition cursor-pointer flex items-center gap-1 shrink-0"
                    title="Modifier cette réponse"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{isEditing ? "Fermer" : "Modifier"}</span>
                  </button>
                </div>

                {/* SELECTABLE OPTIONS DRAWER */}
                {isEditing && (
                  <div className="pt-2 space-y-2 animate-in slide-in-from-top-2 duration-150">
                    <div className="flex flex-wrap gap-1.5">
                      {q.options.map((opt) => {
                        const isSelected = opt === q.currentAnswer;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              onAnswerChange(q.id, opt);
                              setActiveQuestionId(null);
                            }}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                              isSelected
                                ? "bg-white text-zinc-950 shadow-sm font-semibold"
                                : "bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-[var(--ink)] border border-zinc-800"
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3" />}
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom text input */}
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={customText}
                        onChange={(e) => setCustomText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && customText.trim()) {
                            e.preventDefault();
                            onAnswerChange(q.id, customText.trim());
                            setActiveQuestionId(null);
                          }
                        }}
                        placeholder="Ou saisissez une réponse personnalisée..."
                        className="min-w-0 flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition"
                      />
                      <button
                        type="button"
                        disabled={!customText.trim()}
                        onClick={() => {
                          if (customText.trim()) {
                            onAnswerChange(q.id, customText.trim());
                            setActiveQuestionId(null);
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[var(--wine)] disabled:opacity-30 text-white text-xs font-semibold transition cursor-pointer"
                      >
                        Valider
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
