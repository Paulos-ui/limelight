import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Young_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { TestNotice } from "@/components/test-notice";
import { realReels } from "@/lib/reels";
import "./globals.css";

const display = Young_Serif({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-display" });
const text = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-text" });

export const metadata: Metadata = {
  title: { default: "Limelight: save a film, one frame at a time", template: "%s | Limelight" },
  description: "Help pay to restore an old silent film, watch it come back to life, and see your name in its credits.",
};

export const viewport: Viewport = { themeColor: "#f3ae34" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <TestNotice realSlugs={realReels()} />
        {children}
      </body>
    </html>
  );
}
