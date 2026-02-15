import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Space_Mono, DM_Sans } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mailcraft — AI Email Builder",
  description: "Generate production-ready promotional email HTML from natural language."
};

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"]
});

const display = Space_Mono({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "700"]
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${display.variable}`}>{children}</body>
    </html>
  );
}