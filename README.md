# RISEUP — Learn. Play. Improve. (v2.0.0)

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
- Secure password-reset email flow and email-confirmation redirect.
- Private server-side Pro access check, including owner/admin access through a private database table.
- Seven-day trial is claimed through a database function that requires a confirmed email and allows one claim per account.
- Membership entitlement reads are protected by Row Level Security; browser clients cannot write paid entitlements.
- Pro prices are Rs. 199 monthly, Rs. 999 yearly and Rs. 2,499 lifetime.
- Monthly/yearly/lifetime checkout remains disabled until a Pakistan-supported payment provider is selected and signed server-side webhooks are implemented. No fake payment activation is possible.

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
4. Run `supabase/pro_access.sql` in the Supabase SQL Editor.
5. Enable email confirmation in Supabase Auth.
6. For owner access, create/sign in to the owner account, copy its UUID from Supabase Authentication → Users, then replace the placeholder UUID in the final commented SQL statement in `supabase/pro_access.sql` and run that INSERT manually.
7. Restart Vite after changing environment variables.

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

## Full Master learning foundation (v1.5.0)
- Replaced the former six-course starter learning screen with five independent skill paths: Basic Typing, Office & Emails, Keyboard Shortcuts, Excel Formulas, and AI & Coding.
- Added an age-aware learning preference for Kids (6–12), Teens (13–17), Adults (18–59), and Seniors (60+), with larger learning text for younger and senior learners.
- Each skill has its own level, XP, completed-level count and best level, saved locally in the browser.
- Progression is unlimited: Easy 1–20, Medium 21–40, Hard 41–60, Advanced 61–100, Pro 101–200, and continuously scaling Expert from 201 onward.
- A milestone boss challenge appears every 20 levels. The initial lesson content rotates through skill units while difficulty tier and level continue increasing; expanding the content library is an ongoing content milestone.
- Existing arcade modes, typing practice, membership screens and Supabase integration are retained.
- This is a learning-system foundation, not a claim that online races, account sync, APK packaging, a complete 3D art library, or every future course is already finished.

## Validation note for v1.5.0
The source archive was inspected and ZIP integrity is checked after packaging. `npm install` timed out in the build environment, so a production build could not be run here. Run `npm install` and `npm run build` in the repository before deployment.


## v1.6.0 — Premium first page and mode selection

- Rebuilt the first page with a slim top navigation, Guest profile dropdown, premium dark navy hero, original local 3D learner artwork, and exactly three feature cards.
- Added Beginner mode as the available first path and Pro mode as paid / Coming Soon (disabled until launched).
- Added responsive mobile drawer navigation and focus-mode header hiding during game screens.
- Word Attack now requires 50 targets per round and offers player-controlled 1×, 1.5× and 2× speed.
- The generated character image is bundled locally at `public/assets/typerush-teen-typing.png`; no CDN is used.


## RISEUP brand update (v2.0.0)
- Product brand is RISEUP. The legacy GitHub repository name is intentionally unchanged to protect existing deployment wiring.
- Brand promise: Learn. Play. Improve.
- Added a Motivation Hub with short practical articles on mindset, typing accuracy, digital skills and confidence.
- Membership display prices: Pro Monthly Rs. 199, Pro Yearly Rs. 999, Pro Lifetime Rs. 2,499. Paid checkout remains disabled until a payment provider and verified server-side payment webhook are connected.
- The product remains a learning-and-gaming foundation; real-time multiplayer, full 3D environments and Android APK packaging are not claimed as completed.
