# WITNESS — Find the Suspect

A single-page detective memory game built with React + Vite + Tailwind CSS.

## Game Flow
5 linear stages: Auth → Photofit (Scene Intro → Face Flash → Builder) → Police Lineup → Courtroom → Outcome

## Architecture
- **Frontend-only game** — no backend API routes needed, no database
- **Authentication**: Bedrock Passport (Orange ID) via dynamic CDN loading
- **Face generation**: facesjs npm package (procedural SVG faces)
- **State management**: React useState in App.tsx
- **Styling**: Tailwind CSS + Oswald/Special Elite/Bebas Neue Google Fonts

## Key Files
- `client/src/App.tsx` — Main game orchestrator, state management, screen routing
- `client/src/components/game/AuthScreen.tsx` — Splash screen with CTA
- `client/src/components/game/BedrockAuth.tsx` — Bedrock Passport CDN loading & login widget
- `client/src/components/game/GameHeader.tsx` — Header with WITNESS logo, user badge, logout
- `client/src/components/game/StageBar.tsx` — 3-step progress indicator
- `client/src/components/game/Stage1Photofit.tsx` — Scene intro (typewriter) + face flash (countdown)
- `client/src/components/game/PhotofitBuilder.tsx` — Photofit builder with toggle/cycle controls and scoring
- `client/src/components/game/Stage2Lineup.tsx` — Police lineup (8 faces, select 4)
- `client/src/components/game/Stage3Courtroom.tsx` — Courtroom verdict (YES/NO, dark gradient bg)
- `client/src/components/game/Stage4Outcome.tsx` — Outcome screen with share/new crime
- `client/src/components/game/FaceDisplay.tsx` — Reusable face renderer
- `client/src/hooks/useFacesJs.ts` — facesjs npm package loading hook
- `client/src/lib/gameConstants.ts` — Scenes, skin tones, config, outcomes
- `client/src/lib/gameTypes.ts` — TypeScript types and initial state
- `client/src/lib/images.ts` — Centralized image imports from attached_assets via @assets alias

## Environment Variables
- `VITE_BEDROCK_TENANT_ID` — Bedrock Passport tenant ID (public client key)
- `VITE_BEDROCK_SUBSCRIPTION_KEY` — Bedrock Passport subscription key (public client key)

## Image Assets
All images are in `attached_assets/` and imported via `@assets/` Vite alias in `client/src/lib/images.ts`:
- `splash_*.jpg` — Auth screen background
- `s1-1` through `s1-15` — Crime scene backgrounds (Stage 1 intro)
- `s2-1` through `s2-3` — Lineup backgrounds (Stage 2)
- Courtroom (Stage 3) uses a dark gradient fallback (no background images)

## Design Constants
- Colors: #F5C800 (gold), #CC2200 (red), #111 (black bg), #F5F0E0 (cream game container)
- Game container: max-width 500px, centered, 4px black side borders
- Scoring: 20 max pts, 60% threshold to pass photofit
