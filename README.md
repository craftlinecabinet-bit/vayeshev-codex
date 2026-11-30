# Vayeshev Codex — first phone test

An independent implementation for Michael to compare with Claude's app. Android package `com.craftline.vayeshev.codex`, display name **Vayeshev Codex**. It has its own signing key, app storage and progress. Nothing in Claude's checkout is modified.

This is Step 0 only: download Rabbi Chaim Fessel's Rishon, play Bereishis 37:1, record three seconds through the phone's built-in microphone, replay it, and copy a diagnostic report. No tune grading or quiz claims are made. Do not proceed to the full trainer until Michael confirms these tests on his phone.

## Install and check (about five minutes)

1. On the phone, download `Vayeshev-Codex-0.1.0.apk` from the [latest independent release](https://github.com/craftlinecabinet-bit/vayeshev-codex/releases/latest).
2. Open the downloaded file.
3. If asked, allow Chrome to install this app in Android's **Install unknown apps** screen.
4. Tap **Install**.
5. Open **Vayeshev Codex** from the app drawer. Claude's app should remain separately available.
6. Tap **Download test recording**.
7. Tap **Play first pasuk**. Confirm that it starts with Vayeshev after the introduction and stops after Kena'an, before Eileh.
8. Tap **Record 3 seconds**.
9. If asked, tap **While using the app** for microphone access.
10. Speak when the screen says **Recording — speak now (3 seconds)…**.
11. Tap **Play my recording** and check that you hear yourself.
12. Close and reopen the app; replay both recordings.
13. Turn on airplane mode and replay both recordings again.
14. Turn airplane mode off.
15. Open **Diagnostics** and tap **Copy report**.

Optional, while parked: connect the Tesla's Bluetooth and repeat playback, recording and voice replay. Mark whether the Tesla stayed in music mode. Never perform this setup while driving. Send the report or a Diagnostics screenshot if anything fails.

## What is verified and what remains open

- The MP3 is pinned to its 2,853,129-byte length, SHA-256 `afaff074e4f29a56ff8cadd375c74aa2af983c7ee6a2a09871ff9d8c4e7ef1d1`, and 174.414-second duration (1-second metadata tolerance). Partial or changed files cannot replace a valid saved copy.
- The 37:1 sample is 4.82–11.95 seconds. Local speech analysis identified the words and the pause before Eileh; this is **not human ear approval**. The app exposes start/end adjustments and reports that timing is awaiting confirmation.
- Native MediaPlayer seeks and plays from the stored file; the full MP3 is never decoded into memory on the phone.
- Native AudioRecord uses MIC, mono 16 kHz PCM, prefers TYPE_BUILTIN_MIC and verifies the actual route. It refuses a non-built-in microphone or call mode. Acoustic echo cancellation, gain control and suppression are disabled when available. Real phone/Tesla routing remains unverified.
- A completed recording is 48,000 samples, 96,044 bytes including WAV header. Partial recordings never replace the last good recording.
- Recordings stay in private app storage, with cloud backup and device transfer excluded. There is no analytics or upload endpoint.
- Android 7 or newer. Android versions before 9 cannot report the active playback output, and Diagnostics says so.
- Phone installation, actual sound, microphone permissions, Bluetooth behavior, offline persistence and Copy report must still pass on Michael's phone.

## Build

Node 22+, Java 21, Android SDK 36 and the committed Gradle wrapper. Run `npm ci`, then `npm run sync`. Set `VAYESHEV_KEYSTORE` to the permanent PKCS12 path and `VAYESHEV_KEY_PASSWORD` to its password. Alias: `vayeshev-codex`. Never commit or replace the signing key. Optional `VAYESHEV_VERSION_CODE` must increase for every update (default 1).

From `android/`: `gradlew :app:testDebugUnitTest :app:assembleRelease :app:lintRelease`.

The release workflow is prepared for this independent repository. It needs secrets `ANDROID_KEYSTORE_BASE64` and `ANDROID_KEY_PASSWORD`, containing this same permanent key, before it can publish an APK. It does not touch the original repository or website. No cloud build has been claimed until it actually runs.

## Credits and licenses

Hebrew text and derived data: [Miqra according to the Masorah](https://he.wikisource.org/wiki/מקרא_על_פי_המסורה), and [Phonetic MAM / MAM-basics](https://github.com/bdenckla/MAM-basics), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The existing `data/data.json` and `data/content.json` are reused unchanged. Taamey D: GPL with font-embedding exception; see `data/FONT-NOTICE.txt`. Recording: Rabbi Chaim Fessel via [TorahDownloads](https://www.torahdownloads.com/shiur-1005617.html), downloaded directly to the phone and not bundled or redistributed.
