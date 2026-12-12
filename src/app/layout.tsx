import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import { Providers } from "@/shared/components/Providers";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Finanzy",
  description: "Dashboard de gestão financeira pessoal",
  icons: {
    icon: "/FinanzyLogo.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${inter.variable}`}
    >
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen w-full overflow-x-hidden transition-colors duration-300">
        <Providers>{children}</Providers>
        <Script
          src="https://cdn.pluggy.ai/pluggy-connect/v2.1/pluggy-connect.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
