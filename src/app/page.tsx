"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useGameState } from "@/hooks/useGameState";

const JOURNEY = [
  {
    number: "01",
    icon: "♫",
    title: "Play a little music",
    description:
      "Find the piano and let a few gentle notes drift through the trees.",
    color: "blue",
  },
  {
    number: "02",
    icon: "✧",
    title: "Meet the spirits",
    description:
      "Follow the glowing lights. Every spirit has a melody and a story to share.",
    color: "lilac",
  },
  {
    number: "03",
    icon: "❋",
    title: "Make a place to belong",
    description:
      "Bring your new friends home and shape a sanctuary that feels like yours.",
    color: "gold",
  },
];

export default function LandingPage() {
  const { hasExistingSave, startNewGame } = useGameState();

  return (
    <main className="landing-page">
      <div className="landing-grain" aria-hidden="true" />
      <header className="landing-header">
        <Link href="/" className="landing-brand" aria-label="Spirit Grove home">
          <span className="landing-brand-mark" aria-hidden="true">
            ✳
          </span>
          <span>spirit grove</span>
        </Link>
        <span className="landing-header-note">
          <span className="status-dot" />
          A little world, just for you
        </span>
      </header>

      <section className="landing-hero" aria-labelledby="welcome-title">
        <div className="landing-art" aria-hidden="true">
          <div className="landing-art-image" />
          <div className="landing-art-vignette" />
          <motion.div
            className="landing-orb landing-orb-blue"
            animate={{ y: [0, -12, 0], opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="landing-orb landing-orb-gold"
            animate={{ y: [0, 10, 0], opacity: [0.55, 0.9, 0.55] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.8,
            }}
          />
          <div className="landing-art-caption">
            <span className="landing-caption-star">✦</span>
            <span>A quiet place between notes</span>
          </div>
        </div>

        <motion.div
          className="landing-copy"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <div className="eyebrow">
            <span className="eyebrow-line" />
            YOUR NEXT LITTLE ADVENTURE
          </div>
          <h1 id="welcome-title">
            Some souls
            <br />
            just need a
            <br />
            <span>song home.</span>
          </h1>
          <p className="landing-description">
            Wander into a moonlit grove, play a few piano notes, and meet the
            spirits waiting to be found. No rush. Just you, the music, and a
            little bit of magic.
          </p>

          <div className="landing-actions">
            <Link href="/grove" className="landing-primary-action">
              <span>{hasExistingSave ? "Continue your story" : "Enter the grove"}</span>
              <span className="action-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
            {hasExistingSave ? (
              <button
                type="button"
                className="landing-text-action"
                onClick={() => {
                  if (
                    window.confirm(
                      "Start a new game? Your current save will be erased.",
                    )
                  ) {
                    startNewGame();
                    window.location.href = "/grove";
                  }
                }}
              >
                Begin a new story
              </button>
            ) : (
              <Link href="/sanctuary" className="landing-secondary-action">
                <span aria-hidden="true">⌂</span>
                Take a look around
              </Link>
            )}
          </div>

          <div className="landing-footnote">
            <span className="landing-note-icon" aria-hidden="true">
              ♫
            </span>
            Best enjoyed with sound on
            <span className="landing-footnote-divider" />
            A cozy, save-as-you-go game
          </div>
        </motion.div>
      </section>

      <section className="journey-section" aria-labelledby="journey-heading">
        <div className="journey-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE GENTLE WAY TO PLAY
            </div>
            <h2 id="journey-heading">A world that unfolds with you.</h2>
          </div>
          <p>There&apos;s no wrong note here. Take it at your own pace.</p>
        </div>

        <div className="journey-grid">
          {JOURNEY.map((step, index) => (
            <motion.article
              key={step.number}
              className={`journey-card journey-card-${step.color}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16 + index * 0.12, duration: 0.5 }}
              whileHover={{ y: -4 }}
            >
              <div className="journey-card-top">
                <span className="journey-number">{step.number}</span>
                <span className="journey-icon" aria-hidden="true">
                  {step.icon}
                </span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <span>
          <span className="footer-sparkle">✦</span> Made for slow days and soft
          melodies
        </span>
        <span>Keep a song in your heart.</span>
      </footer>
    </main>
  );
}
