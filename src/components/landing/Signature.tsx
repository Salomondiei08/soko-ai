import Link from "next/link";

export function Signature() {
  return (
    <Link className="signature" href="/#hero" aria-label="SokoAI, accueil">
      <svg viewBox="0 0 40 40" width="37" height="37" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${45 * i} 20 20)`}
            fill="currentColor"
            d="M20 20C11 13 13 2 20 0C27 6 24 13 20 20Z"
          />
        ))}
      </svg>
      Soko<span>AI</span>
    </Link>
  );
}
