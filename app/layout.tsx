// frontend/app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";  // ✅ FIX: Import type

export const metadata: Metadata = {
  title: "Synapse — AI Console",
  description: "AI-powered document intelligence dashboard",
};

export default function RootLayout({ children }: { children: ReactNode }) {  // ✅ FIX
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
