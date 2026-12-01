Current version: **0.4.0 — Start practice**. The phone opens directly to spoken, interactive practice: listen, lein, hear a brief melody suggestion, then say next or repeat. No calibration gate. See [PHASE2.md](PHASE2.md) for the current flow and honest limits.

Current update: **0.3.1** fixes the confirmed missing-voice car blocker and adds built-in spoken instructions and offline command windows. See [PHASE2.md](PHASE2.md) for the parked-car test.

# Vayeshev Codex — Phase 2 test build

**Current update: 0.3.0.** Includes experimental microphone feedback and car practice. Start with [PHASE2.md](PHASE2.md) for setup, limitations and phone/car acceptance checks. Install over the existing Codex app; recordings and progress stay separate from Claude’s version.

An independent app for Michael to compare with Claude's version. Package `com.craftline.vayeshev.codex`, display name **Vayeshev Codex**. Its repository, signing key, recordings and progress are separate. This update installs over the earlier Codex test; do not uninstall it first. Claude's checkout and app are unchanged.

[Download the latest APK](https://github.com/craftlinecabinet-bit/vayeshev-codex/releases/latest)

Michael reported that the Step 0 APK worked on his phone. The car test is still pending. This Phase 1 build is ready for phone testing; **Phase 1 acceptance is not complete until Michael checks the audio boundaries and phone checklist below.**

## Start here

1. Install `Vayeshev-Codex-0.3.0.apk` over Vayeshev Codex.
2. Open **More → Recordings → Download the recordings**. There are seven recordings, about 26 MB. The first recording from Step 0 is reused if already verified.
3. Choose your cholam on **Today**, then tap **Continue**. Learn a pasuk with all marks, then without trop, then from scroll letters. Quizzes and new learning alternate.
4. Use **Index** to find any of the 129 pesukim by reference or Hebrew letters. On a pasuk, **Trop**, **Vowels** and **Scroll** affect that pasuk only.
5. Use **More → Plan and progress → Export progress and timings** to keep a backup.

## Included in this test build

- Today, searchable Index, pasuk reader, word details, Tikkun, trop guide, plan and settings.
- Independent marks per pasuk, hold-to-peek, a three-second single-word peek when marks are hidden (tap the word again for details), rehearsal trouble-word marking.
- Seven native downloads verified by exact byte length, SHA-256 and duration within one second. Files remain in private app storage. Playback streams from the file without decoding the whole recording into memory.
- Pasuk/word playback, global player, previous/next, 1x/1.5x/2x/2.5x/3x pitch-preserving speed, listening through an aliyah, and a repeat pause of 1.25 times the pasuk's playback length.
- Nine quiz types, immediate reasons, missed-word tracking and spaced reviews. Practice hides colors, trop-name overlays and reading hints so these cannot reveal an answer. A peek keeps the item in short review.
- New learning is mixed after eight reviews or when at most one eligible review remains. A bridge review from another learned pasuk avoids getting stuck behind the last-two-pesukim rule. Friday is reserved for rehearsal; review due dates are capped at December 4, 11 am New York.
- JSON progress/timing export and validated import. Saved native backup plus browser-local progress. Recordings are not in these JSON backups.
- Diagnostics, copy report, and the original sound/microphone test under **Car**.

Microphone feedback, car drills and personal maftir references are now included as Phase 2 test features; see PHASE2.md. Maftir already has text and quizzes but no reference audio. Keep the app open while listening; backgrounding or an audio interruption pauses playback.

## Timing review — still required

All 112 recorded pasuk boundaries and their word boundaries are **candidates**, not human approvals. Local Hebrew speech alignment produced them; speech recognition confidence is not proof of accurate leining timing. All `checked` flags ship false. The app says this plainly.

1. Open a pasuk from **Index**, then **More → Timing checker**.
2. Play **First 2 seconds** and **Last 2 seconds**. Confirm the first word is complete and none of the next pasuk is included.
3. Nudge either edge by 0.2 seconds or enter seconds and tap **Save adjusted times**. Moving an edge into a neighbor adjusts that shared boundary and clears the neighbor's approval.
4. Tap **These pasuk boundaries sound right** only after listening.
5. If word highlighting is wrong, use **Start word tap-along**, tap at each word's start, then **Save these word starts**. This clears the pasuk approval so the new beginning gets checked again.
6. **Export timings** and send the file back so approved times can be included in a later build.

For a computer checker, run this repository's browser preview. **More → Recordings → Choose original MP3 files** imports the original files named `1005617.mp3` through `1005623.mp3`; identities are verified and the files stay in that browser. The native app downloads directly. The browser preview requires the local server; the Android edition embeds all screens for offline use.

## Phone acceptance checklist (HANDOFF tests 1–7, 11–13)

1. Install the release and confirm **Vayeshev Codex** opens separately from Claude's app.
2. **Download the recordings** completes; **More → Diagnostics** shows all seven saved with matching durations.
3. Play 37:1 after the announcement; it should end before 37:2. Spot-check three pesukim in each aliyah. Correct failures in **Timing checker**.
4. **Index** contains all 129 pesukim; the playing row and global player follow playback.
5. Turn trop off on one pasuk; its neighbors remain unchanged. Hold to peek, release to hide.
6. Tap a word for details (when hidden, the first tap peeks and the second opens details); **Play this word** isolates it.
7. Answer 20 practice questions. Check immediate right/wrong reasons, two other pesukim between repeated questions, and that a missed item becomes due again after about 1–2 minutes. Continue learning when prompted to provide other pesukim between reviews.
8. Close the app completely and reopen it. Check that progress and recordings remain.
9. Turn on airplane mode and check reading, practice and saved audio; turn it off afterward.
10. **More → Diagnostics → Copy report** copies a usable report.

The computer checks do not substitute for this phone checklist. Phone timing tolerance, Bluetooth routing and human pronunciation judgment remain unverified.

## Development and verification

Node 22, JDK 21, Android SDK 36. `npm ci`, `npm test`, `npm run sync`; then in `android`, run `gradlew :app:testDebugUnitTest :app:lintRelease :app:assembleRelease`. For computer preview: `npx vite --host 127.0.0.1 --port 4174` and open http://127.0.0.1:4174/. Signing uses environment variables and an excluded permanent key. CI builds and publishes from `codex/phone-test`.

`tools/timing_candidates.py` runs offline alignment on locally downloaded MP3s. The phone never runs Whisper or bulk-decodes audio. No MP3, private key, voice recording or private progress is committed. See `TEST-STATUS.md` for test evidence, reviewer findings and remaining acceptance limits.

## Credits

Hebrew text: Miqra according to the Masorah (Hebrew Wikisource), CC BY-SA 4.0. Stress, sheva and transliteration: Phonetic MAM/MAM-basics, Ben Denckla, CC BY-SA 4.0. Taamey D font: GPL with font embedding exception; see the font notice. Recordings: Rabbi Chaim Fessel via TorahDownloads, downloaded by the app rather than redistributed.
