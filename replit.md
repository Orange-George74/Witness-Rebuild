# WITNESS — Find the Suspect

A single-page detective memory game built with React + Vite + Tailwind CSS.

## Game Flow
5 linear stages: Auth → Photofit (Scene Intro → Face Flash → Builder) → Police Lineup → Courtroom → Outcome

## Architecture
- **Frontend-only game** — no backend API routes needed, no database
- **Authentication**: Bedrock Passport (Orange ID) via dynamic CDN loading
- **Face generation**: faces.js library loaded from CDN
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
- `client/src/components/game/Stage3Courtroom.tsx` — Courtroom verdict (YES/NO)
- `client/src/components/game/Stage4Outcome.tsx` — Outcome screen with share/new crime
- `client/src/components/game/FaceDisplay.tsx` — Reusable face renderer
- `client/src/hooks/useFacesJs.ts` — faces.js CDN loading hook
- `client/src/lib/gameConstants.ts` — Scenes, skin tones, config, outcomes
- `client/src/lib/gameTypes.ts` — TypeScript types and initial state

## Environment Variables
- `VITE_BEDROCK_TENANT_ID` — Bedrock Passport tenant ID (public client key)
- `VITE_BEDROCK_SUBSCRIPTION_KEY` — Bedrock Passport subscription key (public client key)

## Image Assets (in client/public/)
- `splash.jpg`, `splash-mobile.jpg` — Auth screen backgrounds
- `s1-1.png` through `s1-15.png` — Crime scene backgrounds (Stage 1)
- `s2-1.png` through `s2-3.png` — Lineup backgrounds (Stage 2)
- `s3-1.png` through `s3-3.png` — Courtroom backgrounds (Stage 3)
