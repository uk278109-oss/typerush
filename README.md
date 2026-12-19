# TypeRush — Pro Upgrade 1.2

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
