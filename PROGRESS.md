# PIVOT — Progress

Last updated: 2026-08-12

## What's built

All 4 tabs, the auth flow, and the two modal-style detail/create screens are built against the real Supabase schema (not mocked). Everything below has been exercised end-to-end in the browser web preview with the test account (`pivot.qa.test.7k2m9@gmail.com`) and cross-checked against direct Supabase queries unless noted otherwise.

### Auth — `src/app/(auth)/`, `src/lib/auth.tsx`
Email/password sign-up and sign-in. `AuthProvider` + `Stack.Protected` guards in `src/app/_layout.tsx` handle the redirect: signed-out users only ever see `(auth)`, signed-in users only ever see `(tabs)` + `party/[id]` + `host`. Verified: sign up → profile row created → lands on Home; sign out → redirected back to sign-in.

### Home — `src/app/(tabs)/index.tsx`
Hero card for the earliest upcoming party, list of the rest. Each card shows a real haversine-computed distance (`src/lib/distance.ts` + `src/hooks/use-user-location.ts`), a "HOSTED BY YOU" pill when `host_id` matches the current user, LIVE SOON / VIP crown badges, and the first perk. The "+" button and empty-state "+ Host one" link both push `/host`. Bell icon shows an ember dot when there are unread notifications and navigates to Alerts.

### Map — `src/app/(tabs)/map.tsx` + `map.web.tsx`
Platform-split because `react-native-maps` doesn't support web:
- **Native** (`map.tsx`): real `MapView`, one marker per party (from the `venues_geo` view's lat/lng), tap-to-callout with a "View →" that opens `/party/[id]`, horizontal chip row that pans the camera to a party. Dark `customMapStyle` on Android; iOS/Apple Maps has no equivalent hook so it stays stock. **Not verified on-device or in a simulator — browser-only workflow this whole build, so markers/callouts/native map rendering are unverified.**
- **Web** (`map.web.tsx`): distance-sorted list fallback with an explicit "Live map view available in the mobile app…" note. Verified working.

### Alerts — `src/app/(tabs)/alerts.tsx`, `src/hooks/use-notifications.ts`
Notification list with icon-by-`kind` (flame/users/trophy/award), unread/read background distinction, tap-to-mark-read + navigate to the linked party. Unread count is a single shared React Query cache entry consumed by three places (Alerts screen, tab bar badge, Home bell) so it's one fetch, not three. Verified: seeded notifications rendered correctly, both badges cleared after marking all read.

### Profile — `src/app/(tabs)/profile.tsx`, `src/hooks/use-profile.ts`
Avatar/name/member-since header, Events/Cities/Teams stat row (all derived from real `rsvps`/`venues_geo` joins, not stored counters), removable favorite-team chips with inline add, favorite spots list, badges grid, sign-out link at the bottom. Badge rules (matched by `name`, not array order): First Watch Party, City Hopper, Loyal Fan, Rally Starter, Road Warrior, Championship Watch. **Verification is incomplete**: stats/following/favorite-spots were confirmed against live data, but the `badges` table needed manual seeding (I handed the user an INSERT statement for the six rows) and I never received confirmation it was run or got a chance to verify the earned/locked visual states live.

### Party Detail — `src/app/party/[id].tsx`
RSVP, favorite, VIP reservation (when `is_vip`), live feed (post + like), perks list, directions link. "HOSTED BY YOU" pill in the header. All five mutations verified against real DB rows. One real bug was found and fixed here: `useToggleLike`'s `mutationFn` was reading `likedByMe` from the query cache *after* `onMutate` had already optimistically flipped it, so it always took the wrong branch and silently no-op'd. Fixed by passing `wasLiked` as an explicit mutation argument, same pattern already used for RSVP/favorite/VIP.

### Host — `src/app/host.tsx`, `src/hooks/use-create-watch-party.ts`
Modal-style create-party form: team/opponent/venue/address/date-time/perk, device geolocation for the venue's coordinates (inserted as WKT `SRID=4326;POINT(...)`), auto-RSVPs the host. Verified end-to-end including landing on the new party's own detail screen.

---

## Real device testing

Today was the **first real on-device run**, via a custom Expo Go build (`sign.expo.dev`). It crashed immediately on load:

```
AsyncStorageError: Native module is null, cannot access legacy storage
```

**Root cause**: several native packages had been installed with plain `npm install` earlier in the project (during a stretch where the `npx expo` CLI was silently failing to run at all), which skips Expo's SDK-compatible version resolution. `@react-native-async-storage/async-storage` had drifted to `3.1.1` against `2.2.0` expected for this Expo SDK — a full major-version mismatch between the JS package and what the compiled Expo Go build's native side expects.

**Fix applied**: `npx expo install --check` flagged 12 packages; `npx expo install --fix` realigned all of them. Versions that changed:

| Package | Before | After |
|---|---|---|
| `@react-native-async-storage/async-storage` | 3.1.1 | **2.2.0** |
| `expo` | 57.0.9 | 57.0.12 |
| `expo-router` | 57.0.9 | 57.0.12 |
| `@expo/ui` | 57.0.8 | 57.0.10 |
| `expo-constants` | 57.0.8 | 57.0.8 (unchanged once `expo` itself was current) |
| `expo-image` | 57.0.1 | 57.0.2 |
| `expo-linking` | 57.0.4 | 57.0.5 |
| `expo-location` | 57.0.7 | 57.0.9 |
| `expo-splash-screen` | 57.0.5 | 57.0.6 |
| `expo-symbols` | 57.0.1 | 57.0.2 |
| `react-native-maps` | 1.29.0 | 1.27.2 |
| `react-native-svg` | 15.15.5 | 15.15.4 |

`react-native-maps` and `react-native-svg` were the two installed via plain `npm install` in earlier sessions (Map tab and Profile badge icons respectively) — confirms the user's suspicion that the workaround period left more than just AsyncStorage drifted. `expo-image` picked up an auto-added config plugin entry in `app.json` as part of the fix (left in place, not reverted). `npx expo install --check` now reports "Dependencies are up to date" and `tsc --noEmit` is clean.

**Status: fix applied but not yet confirmed on-device.** The user was about to restart their `npx expo start` terminal process and reload the app on their phone when the session moved on to other requests — that reload/confirmation hasn't happened yet.

---

## Known issues

1. **Wide-open RLS policies.** `venues`, `perks`, and `rsvps` all needed `create policy ... using (true)` SELECT policies added by the user during earlier sessions just to unblock reads (Home's attendee counts, venue names, and perk chips were all silently failing before that). These are fully public reads with no scoping — reasonable for an MVP's public reference/social data, but not something to ship as-is if this goes further.

2. **Write-policy scoping is unaudited.** RLS INSERT policies for `rsvps`, `favorites`, `vip_reservations`, `feed_posts`, and `feed_likes` were only ever exercised with the test account inserting rows under its own `user_id` — I never adversarially tested whether those policies actually enforce `auth.uid() = user_id`, or whether a client could pass an arbitrary `user_id` in the insert payload and impersonate another user. Worth a real check before this handles real users.

3. **Email confirmation / profile-creation coupling.** Supabase Auth's "Confirm email" is currently **disabled** (the user's explicit choice, over the alternative of adding a `handle_new_user`-style DB trigger). Sign-up creates the `profiles` row from the client immediately after `signUp()`, which only works because a session is returned synchronously. If email confirmation is ever re-enabled — which it will need to be before real users — `signUp()` stops returning a session until the link is clicked, the client is unauthenticated at profile-insert time, and profile creation will fail RLS exactly like it did the first time this was hit. The trigger-based fix was scoped but never built.

4. **Badges table seed data unconfirmed.** Badge rule-matching code is written and typechecked, but I handed the user a 6-row `INSERT` for the `badges` table and never got confirmation it was run or got to verify the earned/locked states live.

5. **Pre-existing web console error, not fixed.** `codegenNativeComponent is not a function`, thrown on every page (confirmed via `grep` to originate from `react-native-svg`'s Fabric codegen path, not `react-native-maps`). Non-fatal — every screen still renders and functions — but a real error worth cleaning up separately.

6. **Native map is functionally unverified.** Markers, callouts, camera animation, and the Android dark map style have only been read-reviewed, never run.

7. **No Android Google Maps API key configured.** Needed before any real Android build of the Map screen; out of scope so far since verification has been web/iOS-Expo-Go only.

8. **Location permission flows untested on-device.** Host screen and Map screen both gate on `expo-location` permission prompts that have only been exercised via a stubbed `navigator.geolocation` in the browser — the real native permission dialog, and denial handling on an actual device, haven't been seen yet.

---

## What we were about to do next

1. Confirm the dependency fix actually resolves the on-device crash — user was restarting their `npx expo start` process and about to reload on their phone.
2. Once the app loads on-device, work through the items that were only ever browser-verified: native map markers/callouts, real location permission prompts, general on-device sanity pass across all 5 screens.
3. Decide whether to harden the wide-open RLS policies (issue #1/#2 above) before going further.
4. Decide on the email-confirmation approach (issue #3) if/when confirmation gets re-enabled.
