# Spirit Grove

A cozy browser game where you discover lost spirits, learn their melodies, uncover story fragments, and build a peaceful sanctuary.

**Live demo:** [https://spirit-grove.vercel.app](https://spirit-grove.vercel.app)

![Grove](public/screenshots/grove.png)

## How to play

1. Enter the **Grove** and click glowing orbs to reveal spirits.
2. Match each spirit’s preferred **time of day** and **weather** using the World controls.
3. Play their **melody memory game** to help them find peace.
4. Replay melodies to deepen your bond and unlock all 4 story fragments.
5. When a spirit’s memory is restored, watch their **memory scene** — the grove changes.
6. Visit the **Sanctuary** — helped spirits appear as visitors. Place decorations and upgrade.

Progress auto-saves in your browser (`localStorage`). Use **Continue** / **New Game** on the home page.

## Screenshots

| Grove | Melody challenge | Sanctuary |
| --- | --- | --- |
| ![Grove](public/screenshots/grove.png) | ![Melody](public/screenshots/melody.png) | ![Sanctuary](public/screenshots/sanctuary.png) |

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** + **Framer Motion**
- **Web Audio API** synth for melodies and ambience
- Client-only save system (no backend / no env vars)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm start
```

## Deploy to Vercel (live demo for LinkedIn)

1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo
3. Deploy — leave settings default (Next.js is auto-detected)
4. Copy the live URL into this README and your LinkedIn post

Or from the project folder (requires [Vercel CLI](https://vercel.com/cli) login):

```bash
npx vercel
npx vercel --prod
```

## Project structure

```
src/
  app/                 # Routes: landing, grove, sanctuary
  components/
    grove/             # Grove canvas, spirits, weather, day/night
    music/             # Piano, melody memory, melody learner
    sanctuary/         # Garden grid, shop, visitors
    spirit/            # Story, relationship, memory scenes
    game/              # Shared game state + tutorial
  constants/           # Spirit & melody content
  hooks/               # Game, music, sanctuary hooks
  lib/audio/           # Synth engine & note utilities
  types/               # Shared TypeScript types
public/screenshots/    # README preview images
```

## Features

- 3 spirits with unique melodies, stories, and memory scenes
- Melody memory challenge + free-play piano + practice learner
- Controllable day/night and weather
- Full bond → story fragments → memory scene arc
- Sanctuary builder with charm economy, upgrades, and spirit visitors
- Persistent local saves, continue / new game
- First-run tutorial overlay
- Responsive grove positions and sanctuary grid scaling

## License

Personal portfolio project — feel free to fork for learning.
