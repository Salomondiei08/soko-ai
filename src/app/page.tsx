import { hasLLMKey } from "@/lib/llm";
import { ShopBuilder } from "@/components/landing/ShopBuilder";

export default function HomePage() {
  return <ShopBuilder studio={hasLLMKey() ? "/studioreact" : "/studio"} />;
}
