import type { Metadata } from "next";
import "./globals.css";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/bricolage-grotesque";
import { ThemeProvider } from "next-themes";

import { ConvexClientProvider } from "@/components/providers/ConvexClientProvider";

export const metadata: Metadata = {
  title: "Soko AI | Créez votre boutique en ligne",
  description:
    "Créez votre boutique, personnalisez votre catalogue et recevez vos commandes en Afrique francophone.",
  keywords: [
    "ecommerce afrique",
    "boutique en ligne cote d'ivoire",
    "wave mobile money",
    "orange money checkout",
    "création boutique en ligne",
    "ai website builder",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning className="antialiased">
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
        >
          <ConvexClientProvider>{children}</ConvexClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
