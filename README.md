# FocusVibe

A minimalist ambient-sound and Pomodoro companion for coding sessions — built as a single-page Next.js app with a dark, monospace, terminal-inspired UI.

**[Live demo →](https://focus-vibe.vercel.app/)**

![FocusVibe desktop view](./docs/screenshot-desktop.png)

## Features

- **Pomodoro timer** — 25-minute countdown with a circular progress ring and start / pause / reset controls.
- **Ambient sound generator** — Rain, Waves, Coffee Shop, and Wind, each with independent play/pause and volume control.
  - Every sound is **synthesized in the browser with the Web Audio API** (filtered white/pink/brown noise + slow LFO modulation) — no external audio files, no network requests, no licensing to worry about.
- **Focus task list** — add, check off, and delete micro-tasks for the session; persisted to `localStorage` so your list survives a refresh.
- Responsive, glass-free, monospace (JetBrains Mono) UI that works cleanly on both desktop and mobile.

<p align="center">
  <img src="./docs/screenshot-mobile.png" alt="FocusVibe mobile view" width="320" />
</p>

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- [React 19](https://react.dev) + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com)
- Web Audio API for procedural ambient sound synthesis (`app/lib/ambientAudio.ts`)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view it locally.

Other scripts:

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # lint the project
```

## Project structure

```
app/
  page.tsx             # the whole UI: Pomodoro timer, sound cards, task list
  lib/ambientAudio.ts   # Web Audio noise synthesis + per-sound filter graphs
  layout.tsx, globals.css
```

## Deployment

Deployed on [Vercel](https://vercel.com) — pushes to `main` deploy automatically.
