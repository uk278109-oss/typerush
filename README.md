# TypeRush — Friendly Playful Upgrade 1.4.1

React + Vite typing game and practical learning hub.

## Working in this version
- Responsive dashboard and navigation.
- Solo typing practice with 15 / 30 / 60 / 120 second sessions.
- Word Attack: type target words, manage lives and complete a 10-word round.
- Shooting Range: type all eight target words correctly in sequence.
- Level Challenge: four timed typing missions; WPM and accuracy are checked before XP is awarded.
- Learning World: six courses with lesson explanations, practical activities and knowledge checks.
- Local XP, best WPM, lesson and mission progress saved in the browser.
- Daily XP limits for repeatable arcade and solo rewards.

## Membership implementation
- Free, Monthly, Yearly and Lifetime plan presentation.
- Supabase email/password account sign-in and sign-up when environment variables are configured.
- Seven-day trial is claimed through a database function that requires a confirmed email and allows one claim per account.
- Membership entitlement reads are protected by Row Level Security; browser clients cannot write paid entitlements.
- Monthly/yearly/lifetime checkout is not enabled until a payment provider is integrated and signed server-side webhooks are implemented. Lifetime price is intentionally unset.

## Not connected — deliberately not simulated
- Online Race: real matchmaking, private rooms and realtime player sync need a backend. The screen states that the service is offline; it does not show bots as real players.
- Global leaderboard and account login: require authentication and server-backed scores.
- Cross-device progress, admin tools and verified anti-cheat: require backend work.
- The current arcade visuals are 2D/CSS-styled. Full 3D environments are a separate graphics milestone and are not claimed as implemented.

## Run locally
1. Install Node.js 20 or newer.
2. Extract the ZIP and open this folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL shown by Vite.

## Production build
Run `npm run build`; Vite writes the production files to `dist/`.

## Configure membership backend
1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from a dedicated Supabase project. Never put a service-role key in the frontend.
3. Run `supabase/membership.sql` in the Supabase SQL Editor.
4. Enable email confirmation in Supabase Auth.
5. Restart Vite after changing environment variables.

## Backend phase
Use a dedicated Supabase project for authentication, player profiles, durable progress, realtime matchmaking and server-validated results. Apply strict Row Level Security. Never expose a service-role key in browser code.

## Friendly Playful UI update (v1.4.0)
- Reworked the home dashboard around typing practice, arcade play, Excel, PowerPoint and job-ready learning.
- Added a CSS-drawn student mascot seated at a desk, with a visible keyboard and an animated hand physically resting over and tapping the keys. No external illustration assets are required.
- Added optional synthesized UI, key, correct-answer, wrong-answer and reward sounds using the Web Audio API. Sound can be muted from the top bar; sound is off in browsers that do not support Web Audio.
- Removed the remote Google Fonts import. The interface now uses local system font fallbacks and does not request external fonts or images.
- Existing typing, missions, local XP, learning lessons, membership and Supabase integration files are retained.

Build locally with `npm install` followed by `npm run build`. The source archive does not include `node_modules`.


## Friendly Playful polish (v1.4.1)
- Replaced the pointing-hand emoji with a CSS-drawn hand and forearm positioned over the desk keyboard.
- Added a subtle hand-tapping loop and keycap press/glow animation; reduced-motion preferences remain respected.
- Added distinct start and finish sound cues while keeping sound effects optional and locally synthesized.
