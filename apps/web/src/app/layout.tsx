import type { Metadata } from "next";
import { Caveat, Gabarito, Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const caveat = Caveat({ subsets: ["latin"], weight: "600", variable: "--font-caveat" });
const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL("https://tadpole.work"),
  title: { default: "tadpole: roles that fit your CV, the day they open", template: "%s · tadpole" },
  description:
    "Internships, placements, spring weeks and graduate schemes in the UK, matched to your CV, with the reasons each one fits and the date it closes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-GB"
      className={`${caveat.variable} ${gabarito.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <body className="min-h-dvh bg-surface-page font-sans text-fg antialiased">{children}</body>
    </html>
  );
}
