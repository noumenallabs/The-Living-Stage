import type { ReactNode } from "react";
import type { Metadata } from "next";
import "../globals.css";
import { fontClasses } from "../fonts";

export const metadata: Metadata = {
  title: "The Living Stage",
  robots: { index: false, follow: true },
};

export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontClasses}>
      <head>
        <meta httpEquiv="refresh" content="0;url=/en/" />
      </head>
      <body>{children}</body>
    </html>
  );
}
