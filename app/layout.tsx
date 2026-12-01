import type { Metadata, Viewport } from "next";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/components.css";
import { asset } from "@/lib/paths";

export const metadata: Metadata = {
  title: { default: "Мапа рекомендованих медіа — ІМІ", template: "%s — Мапа рекомендованих медіа" },
  description: "Якісні регіональні та загальнонаціональні медіа України за результатами експертного моніторингу Інституту масової інформації та «Детектора медіа».",
  // Pilot build: keep it out of search engines until IMI approves the launch
  robots: { index: false, follow: false },
  icons: { icon: asset("/brand/imi.svg")! },
};

export const viewport: Viewport = { themeColor: "#f2f1f7", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <head>
        {/* Weak devices and data saver get the light version: no glass blur, no ring motion */}
        <script dangerouslySetInnerHTML={{ __html: "try{var n=navigator;if((n.hardwareConcurrency&&n.hardwareConcurrency<=2)||(n.deviceMemory&&n.deviceMemory<=2)||(n.connection&&n.connection.saveData))document.documentElement.classList.add('lowfx')}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
