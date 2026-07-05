# Amber — Mobile (Expo)

The native companion to the Amber web app: a calm place to preserve your voice, words,
and memories. Built with Expo SDK 56, Expo Router, Supabase, and the Anthropic API behind a
Supabase Edge Function — the same architecture as Tend.

## What's inside
- **Expo Router** file-based navigation (`app/`), with a 5-tab shell: Home, Vault, Circle,
  Assistant, You.
- **Supabase** auth (email/password, AsyncStorage session), Postgres, and the private
  `vault` storage bucket. It uses the **same database** as the Amber web app.
- **Zustand** store (`src/store/useStore.js`) mirroring the web data layer.
- **Legacy Assistant** via a Supabase Edge Function (`supabase/functions/assistant`) that
  keeps the Anthropic key server-side. It has two modes: grounded chat, and `compose` for the
  memoir feature.
- Voice recording (expo-audio), photos/video/documents (expo-image-picker,
  expo-document-picker).

### Screens
- **Home** — greeting, counts, upcoming releases, and an Explore hub.
- **Vault** — searchable, filterable memory grid with photo thumbnails.
- **Memory detail** — audio playback, images, transcript, edit, delete.
- **Preserve a memory** — voice, photos/video, documents, note, tags, recipients, AI consent;
  can be opened pre-seeded with a guided prompt.
- **Timeline** — every memory in the order it was given, grouped by year.
- **Themes** — memories gathered by tag, with an optional AI reflection per theme.
- **Memoir** — the assistant weaves chosen memories into a chapter you can save to the vault.
- **Legacy Circle** + **Family tree** — the people you're preserving for, and the generations
  your story belongs to (`family_members`).
- **Messenger** — schedule a message for a date, a milestone, or now.
- **Legacy plan** — name executors and record how your messages are released (`executors`).
- **Reminders** — opt-in local notifications that nudge you to keep preserving, with
  frequency (daily / every few days / weekly / monthly) and time-of-day options, plus a
  one-off reminder on the day a scheduled message is due. Fully on-device — no push server or
  tokens. Preferences are stored locally via AsyncStorage.
- **Prompts** — guided sparks that open the add-memory screen around a question.
- **You** — profile, photo, and account.

## Setup
1. **Install:** `npm install`
2. **Configure Supabase:** in `app.json`, set `extra.supabaseUrl` and `extra.supabaseAnonKey`
   to your project's values (the same project as the web app). The anon key is safe to embed.
3. **Database:** already set up if you ran the web app's `supabase/setup.sql`. That file
   provisions every table this app uses — including `executors`, `family_members`, and
   `ai_interactions` — plus the `vault` bucket and all policies. If you haven't run it, run it
   once in the Supabase SQL Editor.
4. **Assistant (recommended):**
   - `supabase functions deploy assistant`
   - `supabase secrets set ANTHROPIC_API_KEY=sk-ant-...`
5. **Run:** `npx expo start` (use a dev build for audio recording — Expo Go can't record).

## Ship to TestFlight (EAS)
1. Set `extra.eas.projectId` in `app.json` (from `eas init`).
2. `eas build --platform ios --profile production`
3. `eas submit --platform ios`

## Deliberately left out (for now)
- **Auto-transcription** of voice notes — no direct React Native equivalent to the browser
  speech API; add a provider (e.g. Whisper) later.
- **Voice narration / read-aloud** of text — removed from this build by request.
- **Remote push notifications** (alerting a *recipient* when a message releases) — needs a
  push token per user plus a server-side scheduler. Local reminders (below) are built in; this
  server-driven piece is not.

> Local reminders require a dev build or the installed dev client — scheduled notifications
> don't fire in a bare Expo Go session on newer SDKs. If `npm install` picks a mismatched
> version, run `npx expo install expo-notifications` to pin the right one for your SDK.

## Other notes
- Dates use text fields (YYYY-MM-DD); a native picker can be added with
  `@react-native-community/datetimepicker`.
- Memory editing covers title/note/tags; attachment add/remove on existing memories is a
  follow-up.
- Video and documents open via the system viewer; inline video can be added with
  `expo-video`.
- The public web `/claim/[token]` recipient flow stays on the web app; mobile focuses on the
  creator's side (composing, scheduling, and planning).
