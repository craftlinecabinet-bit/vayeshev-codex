# Phase 1 verification — November 30, 2026

Status: built for Michael's phone testing. Not accepted as finished Phase 1: all 112 timing candidates need listening review and the new APK needs the phone checklist. Michael confirmed the earlier Step 0 APK worked; car test still pending.

## Automated and desktop checks

- Ten Node tests: all129 reading items and9quiz types, valid choices/no divine-name word quizzes, independent marks/kri display, missed-item recovery, peek/deadline, recent-verse exclusion, malformed backup rejection, new-learning mix/queue recovery, ease floor, shared timing-boundary edits. (Some assertions share a test.)
- Data: 129 verses, 1,537 words, 5,664 unique questions; exact seven recording manifests and complete structurally valid112pasuk/word timing candidates.
- TypeScript and Vite build passed. Android unit tests and release lint passed (0 errors; 33 warnings, including existing resource and framework warnings).
- Browser at390x844: Hebrew rendering, learning fade sequence, index129rows/search39:8, per-pasuk trop independence, word sheet, quiz feedback and automatic new material.
- Browser real Rishon MP3 imported and hash verified; pasuk playback, global player across tabs and timing-edge playback exercised. Diagnostics copied; saved progress survived reload. These are browser observations, not native phone claims.

## Independent review

Reviewer Ohm was given the definition of done and built outputs, without prior implementation context. Initial review withheld acceptance:

1. P1: trop colors leaked clues in551of1,521trop questions. Fixed: no colors, trop names or reading hints in practice; hidden trop also disables colors in the reader.
2. P1: last-two-verse exclusion could permanently stall a queue with just one or two learned verses. Fixed: the activity planner introduces a new pasuk when the eligible queue is small, and can use a bridge read from a different learned pasuk.
3. P2: automatic new-material mixing absent. Fixed: introduce new learning after eight reviews or at most one eligible due question, with immediate first test.

Follow-up review confirmed the answer clues and initial mixing fixes. It found two additional P2 issues: bridge reads could grant mastery without waiting, and a Friday queue with fewer than three learned verses could remain blocked. Fixed: bridge reads run only to unblock existing due items, award no mastery or scheduling credit, and can use an ungraded rehearsal interlude from another pasuk on Friday. Regression test added.

## Not verified / intentionally deferred

- Human timing targets (pasuk start within0.15s, word starts around0.1s). All flags remain unchecked; confidence is not timing accuracy.
- Native phone download/persistence/airplane mode, long playback and timing stop accuracy. Use README checklist1–7and11–13 equivalents.
- Car/Bluetooth routing and screen-off playback. The original sound-test screen is retained; foreground-only Phase1 pauses in the background.
- Microphone grading, car drills and maftir reference recording are Phase2, not promised in this build.
- Browser offline launch is not provided; native screens are bundled offline.

Final focused reviewer recheck: **both remaining P2 findings closed** in `main-CqhLkSz3.js`. All-future reviews return wait. Friday blockage resolves with two ungraded interludes for one learned verse or one interlude for two learned verses. Finishing an interlude does not change mastery, due dates, counts or reviewRun. No remaining defects found in that focused recheck. Phone and human timing acceptance remain pending.

## Playback-speed update 0.2.1

Michael requested faster choices instead of slow playback. Both speed menus and the Android playback validation now allow 1x, 1.5x, 2x, 2.5x, 3x. Existing 0.7x/0.85x saved settings migrate to1x without discarding progress; all faster choices round-trip in backups. Eleven Node tests and web build passed. Pitch-preserving playback remains enabled; actual sound quality at high speeds needs Michael's phone check.

## Phase 2 update 0.3.0

Native compile, Android unit tests and release lint passed. Five TuneAnalyzer synthetic tests passed;18Node tests passed, including a ten-turn car simulation using mocked native audio. Browser layout checked at390x844. Native phone/Tesla behavior and real-voice accuracy remain unverified; see PHASE2.md.

Independent reviewer Ptolemy initially blocked release for4P1findings: Stop could lose a pending permission race; interruption/background events lost the saved pasuk; unchecked timings could produce automatic grades; and correcting a saved false flag duplicated reviews and retained the mistake. All were reported and fixed, with regression tests for cancellation, grade replacement and provisional-grade exclusion. The follow-up reviewer reproduced all four cases against actual TypeScript with mocked native calls and found **no remaining blockers in those focused reproductions**. Automatic focus recovery and actual Android routing still need phone/car testing.

## 2026-12-01: 0.3.1 car sound and voice controls

Michael's device report confirmed missing offline English TTS blocked the old car setup and every sound-check step. This update packages 194 English instructions, runs sound checks independently, and adds a shared media-output selector/volume diagnostics. Offline Vosk commands use the phone MIC in announced 4.5-second windows. Real Tesla playback and microphone acceptance are still pending.

25 Node tests pass, including independent sound checks, spoken turn guidance, all command flows, Stop during a command, and 10-turn regression. Android tests: 11 passed (including 2 new exact-command/confidence checks); lint and signed release build passed. A desktop Vosk run on six synthesized samples recognized again, next, play it, stop, and rejected hello there / do not stop. This is not real-voice or road-noise accuracy evidence.

Independent reviewer found Stop could be followed by correction playback, and command-model setup failure could retain focus/screen-awake. Both were reported to Michael, corrected, covered by reproductions, and independently rechecked: both focused blockers resolved, 25 tests passed. Initial release build lacked signing environment; subsequent lint flagged a missing explicit permission check; both were corrected and the final build passed. Keep actual device acceptance open.

## 2026-12-01: 0.4.0 simplified practice

Rebuilt default phone entry and car flow around one Start practice button, whole-pasuk listen/record/feedback/command sequence, sequential next, inline recording preparation, natural-language aliases and voice pause/continue. Optional tools moved under More. Calibration is optional and coach feedback never certifies havara or awards automatic mastery.

30 app tests pass, including no-calibration flow, command-instead-of-reading bypass, pause during welcome, preparation across aliyah boundaries, and saving place on stop. Natural Vosk test caught a homophone confidence split between lets and let's; fixed by a single grammar spelling with apostrophe normalization. Six synthesized natural commands passed, two negative phrases rejected,22 actual Fessel snippets (3/5seconds) rejected as commands. Phone-size UI checked at390x844; controls moved above text to stay accessible for long pesukim.

Independent reviewer found pause during introduction disabled voice resume, partial downloads broke aliyah transitions, and Stop did not save selected position. All findings were reported to Michael and addressed with regression tests; Follow-up review confirmed all three focused findings resolved and all30 Node tests passed; extra reproductions verified resume during the pause announcement, saving the next pasuk, and button Stop preventing further capture. Real voice, Tesla routing and pronunciation validity remain unaccepted.
