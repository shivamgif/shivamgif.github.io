import type { Metadata } from "next";
import { Baloo_2 } from "next/font/google";
import "../globals.css";

const title = Baloo_2({ variable: "--font-title", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Component catalog — Shivam Singh Rajput",
  description: "Forty interface effects, transitions and UX principles, each one live with its source.",
};

// A root layout of its own: the 3D stage in app/[locale] belongs to the home page.
export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${title.variable} antialiased`}>
      <body className="!bg-paper">{children}</body>
    </html>
  );
}
