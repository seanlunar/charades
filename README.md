# Malawi Charades

A party game for one phone. Hold the phone on your head, friends describe or act out the word, and you tilt to score. Words are in Chichewa and English. It works offline.

"Malawi Charades" is a working title. Change it in `app.json`, `src/app/index.tsx` and `src/app/_layout.tsx`. Settle `android.package` in `app.json` before the first Google Play release, because it cannot change after that.

## Run it

You need Node.js 22.13 or later.

```
npm install
npx expo start
```

Scan the QR code with Expo Go on an Android phone on the same Wi-Fi. If Expo Go says it does not support SDK 58, make an installable build instead, on Expo or on GitHub.

## Build the APKs on Expo

You need a free [Expo account](https://expo.dev/signup). The first time, sign in and link the project, then commit the change this makes to `app.json`:

```
npx eas-cli@latest login
npx eas-cli@latest init
```

Then build each APK. Expo shows a link and a QR code to install it from:

```
npx eas-cli@latest build --platform android --profile phones
npx eas-cli@latest build --platform android --profile older-phones
```

Let Expo create the signing key when it asks. Its key differs from the GitHub test key, so uninstall a GitHub build before installing an Expo one.

## Build an APK on GitHub

1. On GitHub, open **Actions**, choose **Build APK**, then **Run workflow**.
2. When the run has a green tick, open it and download an APK under **Artifacts**. Both are kept for 30 days.
   - `malawi-charades-N.apk` is for most phones.
   - `malawi-charades-N-older-phones.apk` is for phones that refuse the first one, including many low-cost phones.
3. Open the file on an Android phone and allow the install when asked.

This APK is signed with a shared test key, so it is for testing only. Google Play needs a separate build with your own key: keep that key out of this repository.

## Change the words

Edit `data/words.csv`, then run `npm run decks`.

| Column | Meaning |
| --- | --- |
| `id` | Never reuse or change one: phones remember seen words by id |
| `deck` | food, animals, places, daily, culture, famous, jobs, things, funny or bible |
| `en`, `ny` | English and Chichewa. `ny` may be empty |
| `ny_source` | `supplied` came with the original list, `draft` still needs a fluent speaker to check it, `checked` has been checked |
| `note` | Optional meaning, shown after the round |
| `act` | `yes` if the word can be acted without talking |
| `status` | `use` is in the game, `hold` needs a decision, `later` is for a bonus deck, `cut` was too much like another word |

Menu text is in `src/i18n.ts`. Its Chichewa is also a draft.

## Checks

```
npm test
npm run typecheck
npm run lint
```

## Libraries left out of the app

`expo.autolinking.exclude` in `package.json` keeps Reanimated, Worklets and Gesture Handler out of the Android and iOS apps. Expo Router installs them, but no screen uses them and they add size and build time. Remove them from that list before using animations, gestures or a drawer menu that need them.

## Where things are

- `src/game/`: the rules (tilt, scoring, word choice), with no screens in them, so they can be tested
- `src/app/`: one file per screen, using Expo Router
- `src/data/decks.ts`: deck names and colours
- `src/useTilt.ts`: reads the accelerometer. It does not use DeviceMotion, which needs a gyroscope that many cheap Android phones lack
