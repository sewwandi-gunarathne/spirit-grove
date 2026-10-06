"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AudioContextProvider from "@/components/music/AudioContextProvider";
import { useGameState } from "@/hooks/useGameState";

export default function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { saveNow, resetGame } = useGameState();

  return (
    <AudioContextProvider>
      <div className="game-shell min-h-screen">
        <nav className="sg-game-nav" aria-label="Main navigation">
          <div className="sg-game-nav-inner">
            <Link href="/" className="sg-game-brand">
              <span className="sg-game-brand-mark" aria-hidden="true">
                ✳
              </span>
              <span>spirit grove</span>
            </Link>

            <div className="sg-game-nav-actions">
              {[
                { href: "/grove", label: "Grove", icon: "✧" },
                { href: "/sanctuary", label: "Sanctuary", icon: "⌂" },
              ].map(({ href, label, icon }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className={`sg-nav-btn ${pathname === href ? "sg-nav-active" : "sg-nav-inactive"}`}
                >
                  <span className="sg-game-nav-icon" aria-hidden="true">
                    {icon}
                  </span>
                  <span>{label}</span>
                </Link>
              ))}
              <button
                type="button"
                onClick={() => saveNow()}
                className="sg-nav-btn sg-nav-inactive sg-game-utility"
                aria-label="Save your game now"
                title="Save now"
              >
                <span aria-hidden="true">↧</span>
                <span className="sg-game-utility-label">Save</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Reset save and start over? This cannot be undone.",
                    )
                  ) {
                    resetGame();
                    window.location.href = "/";
                  }
                }}
                className="sg-nav-btn sg-nav-inactive sg-game-reset"
                aria-label="Reset your save"
                title="Reset save"
              >
                <span aria-hidden="true">↻</span>
              </button>
            </div>
          </div>
        </nav>

        <main className="sg-game-main">{children}</main>
      </div>
    </AudioContextProvider>
  );
}
