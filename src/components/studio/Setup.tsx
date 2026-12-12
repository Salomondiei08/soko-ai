import { Brand, ThemeSwitch } from "../landing/Brand";
import type { ReactNode } from "react";
import "./studio.css";

export function Setup({
  children,
  tools,
  title,
}: {
  children: ReactNode;
  tools?: ReactNode;
  title: string;
}) {
  return (
    <div className="setup">
      <header>
        <Brand />
        {tools}
        <ThemeSwitch />
      </header>
      <main>
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}

export function PromptStep({
  value,
  onChange,
  submit,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  submit: () => void;
  error: boolean;
}) {
  return (
    <form
      className="prompt-step"
      onSubmit={(event) => {
        event.preventDefault();
        if (value.trim()) submit();
      }}
    >
      <label htmlFor="request">Que souhaitez-vous vendre ?</label>
      <textarea
        id="request"
        required
        maxLength={1600}
        placeholder="Par exemple, des bijoux en or à Abidjan…"
        rows={4}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p role="alert">
          Impossible de préparer les questions. Réessayez dans un instant.
        </p>
      )}
      <button disabled={!value.trim()}>
        {error ? "Réessayer" : "Continuer"}
      </button>
    </form>
  );
}

export function PaneToggle({
  editing,
  change,
}: {
  editing: boolean;
  change: (editing: boolean) => void;
}) {
  return (
    <div className="pane-toggle">
      <button aria-pressed={editing} onClick={() => change(true)}>
        Modifier
      </button>
      <button aria-pressed={!editing} onClick={() => change(false)}>
        Aperçu
      </button>
    </div>
  );
}
