import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { ConvexClientProvider } from "@/components/providers/ConvexClientProvider";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "SokoAI | Crée ta boutique en ligne",
  description:
    "Crée ta boutique en ligne, présente tes produits et configure tes modes de paiement et de livraison.",
  keywords: [
    "ecommerce afrique",
    "boutique en ligne cote d'ivoire",
    "wave mobile money",
    "orange money checkout",
    "ai website builder",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={cn("h-full antialiased dark", "font-sans", geist.variable)}
    >
      <body className="min-h-screen overflow-x-hidden bg-black text-white selection:bg-white/20 selection:text-white">
        <ThemeProvider
          attribute="class"
          storageKey="soko-theme"
          defaultTheme="dark"
          enableSystem={false}
        >
          <ConvexClientProvider>{children}</ConvexClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
