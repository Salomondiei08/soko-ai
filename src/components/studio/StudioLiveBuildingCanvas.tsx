"use client";

import Image from "next/image";
import { LoaderCircle } from "lucide-react";

export function StudioLiveBuildingCanvas({
  image,
  stage,
}: {
  image?: string;
  stage: "questions" | "generating";
}) {
  return (
    <div className="relative isolate h-full grid place-items-center overflow-hidden bg-zinc-950">
      <div className="relative w-[78%] max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-zinc-900 shadow-2xl">
        <div className="flex gap-1.5 p-4 items-center text-sm text-zinc-300">
          <span className="size-2 rounded-full bg-orange-400" />
          <span className="size-2 rounded-full bg-white/25" />
          <span className="size-2 rounded-full bg-white/25" />
          <span className="ml-auto">Exemple de vitrine</span>
        </div>
        <div className="relative h-[42dvh]">
          <Image
            src={image?.startsWith("/") ? image : "/templates/naya.webp"}
            fill
            alt=""
            sizes="40vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/85 via-transparent to-transparent" />
          <p className="absolute bottom-6 left-6 text-4xl tracking-tight font-serif text-white">
            La collection
          </p>
        </div>
        <p
          className="p-5 text-zinc-300 text-sm flex gap-3 items-center"
          role="status"
        >
          {stage === "generating" ? (
            <>
              <LoaderCircle className="animate-spin" size={18} />
              Préparation des modèles…
            </>
          ) : (
            "Tes réponses serviront à créer trois versions de ta boutique."
          )}
        </p>
      </div>
    </div>
  );
}
