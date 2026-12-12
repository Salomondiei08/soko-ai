import { BoltLandingPage } from "@/components/landing/BoltLandingPage";
import { hasLLMKey } from "@/lib/llm";

export default function HomePage() {
  return <BoltLandingPage studio={hasLLMKey() ? "/studioreact" : "/studio"} />;
}
