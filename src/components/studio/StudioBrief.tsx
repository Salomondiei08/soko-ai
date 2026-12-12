import { ArrowRight } from "lucide-react";

/** Submit to the current studio so direct visits use the same flow as the homepage. */
export function StudioBrief({ prompt }: { prompt: string }) {
  if (prompt) {
    return (
      <section className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight">Votre projet</h1>
        <p className="text-base leading-relaxed text-zinc-300 [overflow-wrap:anywhere]">
          {prompt}
        </p>
      </section>
    );
  }

  return (
    <form
      method="get"
      className="space-y-5"
      onSubmit={(event) => {
        const field = event.currentTarget.elements.namedItem(
          "prompt",
        ) as HTMLTextAreaElement;
        field.value = field.value.trim();
        if (!field.reportValidity()) event.preventDefault();
      }}
    >
      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
        <label htmlFor="studio-prompt">Décrivez votre boutique</label>
      </h1>
      <textarea
        id="studio-prompt"
        name="prompt"
        required
        rows={4}
        placeholder="Une boutique de robes en wax à Dakar, avec paiement par Wave…"
        className="block w-full rounded-2xl bg-zinc-900 border border-zinc-700 p-4 text-base leading-relaxed placeholder:text-zinc-400 focus:outline-offset-4 focus:outline-orange-400"
      />
      <button className="ml-auto flex min-h-11 items-center gap-3 rounded-full bg-white px-5 text-base font-semibold text-zinc-950 transition hover:bg-zinc-200 active:scale-95">
        Continuer <ArrowRight size={18} />
      </button>
    </form>
  );
}
