import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontClasses } from "../fonts";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3EFE7" },
    { media: "(prefers-color-scheme: dark)", color: "#0D0C0A" },
  ],
};

export const metadata: Metadata = {
  title: "The Living Stage",
  robots: { index: false, follow: true },
};

const themeInitScript = `(()=>{var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)"),p="system";try{p=localStorage.getItem("tls-theme")||"system"}catch{}var t=p==="light"||p==="dark"?p:m.matches?"dark":"light";d.dataset.theme=t;var c=t==="dark"?"#0D0C0A":"#F3EFE7";document.querySelectorAll('meta[name="theme-color"]').forEach(e=>e.setAttribute("content",c))})();`;

export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontClasses} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <meta httpEquiv="refresh" content="0;url=/en/" />
      </head>
      <body>{children}</body>
    </html>
  );
}
