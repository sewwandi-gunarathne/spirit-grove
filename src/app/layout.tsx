import type { Metadata } from "next";
import "./globals.css";
import "./animations.css";
import Providers from "@/components/game/Providers";

export const metadata: Metadata = {
  title: "Spirit Grove — Cozy Spirit Melody Game",
  description:
    "Discover lost spirits, play their melodies, uncover stories, and build a peaceful sanctuary. A browser game built with Next.js and Web Audio.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
