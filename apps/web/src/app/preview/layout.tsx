import type { Metadata } from "next";
import { Gabarito, Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";

const gabarito = Gabarito({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-gabarito" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "tadpole design preview",
  robots: { index: false, follow: false },
};

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${gabarito.variable} ${geist.variable} ${geistMono.variable} font-sans text-fg`}>
      {children}
    </div>
  );
}
