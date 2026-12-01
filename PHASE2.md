# Start practice — version 0.4.0

The default flow now opens directly on **Start practice**. Start while parked with the phone connected to the car and the app kept on screen. The app prepares any recordings needed for this session, plays the whole pasuk, then invites you to lein after the beep. It gives brief provisional melody feedback and offers the next pasuk or a repeat. No calibration or timing-approval setup is required.

Say **play next**, **okay play next**, **let’s repeat**, **repeat**, **play it again**, **pause**, **continue**, or **stop** when it is your turn or when asked after feedback. A short English request instead of leining is interpreted as a command, not graded as a reading. Pause keeps listening locally for continue/stop while the app remains open. Commands cannot interrupt reference playback; the large buttons can. Silence after the feedback advances to the next pasuk. Your place is saved. Defaults: ten pesukim in order; starting pasuk and speed under **Choose where to start**.

Feedback says **No clear trop difference found** or **Possible trop difference near word ...**, and plays the relevant reference phrase. This is an experimental melody comparison, not a verified pronunciation judgment. It does not certify havara or silently award mastery. Exact word positions remain estimated. Improving real-voice melody accuracy and reliable havara assessment are unfinished work, not solved by this interface change.

The optional **More** screen contains sensitivity calibration, maftir references, speaker settings and help report. The header opens the existing reader. Your independent Codex data and package remain separate from Claude’s app.

Validation: 30 app tests at implementation check; Android build/unit/lint checks; natural-command model tested with six synthesized commands, two negative phrases, and22 actual Fessel snippets. These checks do not establish your voice or Tesla routing. Independent review findings and fixes are recorded in TEST-STATUS.md.

---

## Earlier Phase 2 documentation (the old setup flow)

# Phase 2 — phone and parked-car test

Version 0.3.1 is an independent **Vayeshev Codex** update. Install it over the existing Codex app, without uninstalling. Saved recordings and learning progress remain. Claude's app is unchanged.

This is a test build, not a claim that Phase 2 has passed on your phone. Melody feedback is experimental. Vowels, consonants and stress need your own check. All shipped word timings remain unapproved; car results using those estimates are spoken as provisional and **do not automatically change progress**.

## First try at home

1. Open a pasuk in **Index**, then **Lein it — record and check**.
2. Allow microphone access. Tap **Hear the reference**, then **Lein this pasuk**.
3. Keep quiet briefly while the noise level is measured. Sing after the high beep. Recording ends after about 1.5 seconds of silence, when you tap **Done singing**, or at twice the reference length.
4. Review the suggested words and trop names. **Hear it in context** includes the preceding word through the next strong stop. Tap a word to mark or unmark it.
5. **Save my checked result** saves your judgment into practice. Correcting and saving again replaces this attempt, rather than counting another review.
6. Open **Calibrate**. Record and approve three different pesukim you know well. This sets a personal melody tolerance; it does not approve reference timings.

The reference word times can be checked in the reader's **More → Timing checker**. Confirm the pasuk edges, use word tap-along, save the word starts, then confirm the pasuk edges again. Automatic car grading only saves when both pasuk and word timings are checked. Other car attempts remain provisional.

## First car test — while parked

1. Connect the phone to the Tesla's Bluetooth media audio. Open **Car → Open car mode → Sound check**.
2. Run the first four steps: spoken prompt, high/low beeps, reference recording, and phone-microphone recording/replay. Mark **Heard in car** or **Not heard / call mode**. The car must stay in media/music mode, including during recording.
3. In **Car**, choose **Listen and repeat**, one aliyah, and **10** pesukim. Tap **Start car session**. The app keeps the screen awake while active. It plays weak/new pesukim twice, leaving a repeat pause.
4. After that passes, try **Test me** with the three calibration examples approved. The loop announces the pasuk, gives the prior-pasuk cue, records after a beep, gives provisional or checked feedback, and allows at most two retries. **Trouble words only** limits the choice to pesukim with marked trouble words.
5. Trigger a navigation announcement or incoming call while parked. Verify the recording stops and does not save an interrupted attempt. A transient navigation interruption is intended to resume the current pasuk after audio focus returns. A full focus loss, call or app switch can require **Resume session**.
6. Use **Pause** or **Stop session** before changing setup. Keep the app on screen. Screen-off operation and steering-wheel controls are not included. After each turn the app announces a command window: say again, next, play it, or stop after the beep. Commands are not heard during playback or leining. Silence advances automatically.

Spoken instructions are packaged in this update and need no Android voice installation. Voice commands use the included Vosk English model locally through the phone microphone. It does not upload recordings or use a cloud speech service. A quiet parked-car test is required before trying a drive; no screen interaction should be needed during the ten-pasuk loop.

## Maftir reference

Open **Reference**. Record each of the17maftir pesukim in full, one at a time. Tap **Done singing**, listen back, then **Save as this pasuk's reference**. Replacing an existing reference asks for confirmation. Each clip stays in private app storage and is retained across APK updates.

Personal-reference word positions are estimated by syllable length in this build. Therefore automatic car grades for those clips remain provisional and are not saved. You can listen, compare experimentally, and save a manually checked result. Recordings are not part of the JSON learning backup, so uninstalling the app removes them.

A focused TorahDownloads search found the Shabbos Chanukah **haftorah**, but did not establish a matching first-day Torah leining recording for Numbers7:1–17. The app does not substitute the haftorah. [TorahDownloads leining catalogue](https://www.torahdownloads.org/c-348-leining.html?page=9).

## Acceptance checklist — HANDOFF tests8–10 plus persistence

- Lein37:1 correctly: expect no flag or at most one after calibration and checked timings. Deliberately change one word's melody: check whether the correct word and trop are identified. Report both false flags and missed errors.
- Repeat with Bluetooth connected: phone microphone in **Report**, media mode maintained, audio through the car.
- Run10pesukim without touching the screen; verify it stays awake and completes the session.
- Pause/resume, interruption, and Stop during a permission prompt must not restart recording unexpectedly.
- Close and reopen; calibration, sound-test answers, references and progress remain. Try saved audio and built-in instructions/voice commands in airplane mode.
- **Report → Copy report** captures Phase2 state, microphone permission, last route, audio mode and recent errors.

Phase2 remains unaccepted until Michael performs these real-device checks. Synthetic and mocked tests cannot verify Tesla routing, microphone quality, silence detection in road noise, or real-voice melody accuracy.

## Implementation and test evidence

- Native MIC mono16kHz capture with built-in route checks. Echo cancellation, automatic gain control and noise suppression are disabled where available; failure to disable processing rejects capture. Playback and capture are sequential. No SCO, voice-communication audio source or call-mode routing is requested.
- Only the reference pasuk slice is decoded. YIN pitch70–450Hz, octave correction, 10ms frames, loudness and13MFCCs; singer-relative semitone normalization; banded dynamic time warping with0.6stretch penalty. The worst at most3word candidates are displayed. Low voicing, clipping or inadequate duration yields no grade.
- Five Java analyzer tests passed: pitch estimation, key transposition, silence rejection, localized melody change and global tempo normalization. These are synthetic tests, not published accuracy measurements.
- Eighteen Node tests passed, including actual-TypeScript mocked flows for pending-permission cancellation, replacement of a corrected grade, provisional timing exclusion, and ten car turns with retry caps.
- Phone-size browser UI checked for Car, Calibrate, Reference and Sound check; native controls are correctly unavailable in browser mode.
- Independent reviewer initially found four P1 issues (permission cancellation, lost resume position, unchecked automatic grading and duplicate corrected results). Those findings were reported to Michael and fixed; follow-up status is in TEST-STATUS.md.

Android implementation references: [MediaCodec](https://developer.android.com/reference/android/media/MediaCodec), [PCM output format](https://developer.android.com/reference/android/media/MediaFormat#KEY_PCM_ENCODING), [TextToSpeech](https://developer.android.com/reference/android/speech/tts/TextToSpeech).

## December 1 car-audio update (0.3.1)

Michael reported all app audio silent in Tesla, other phone music working, and no call-mode switch. His copied Report confirmed Offline English prompts: false and repeated missing-voice errors before any media output was observed. Every sound-check step first required that Android voice, so its failure prevented even the beep and reference tests. Those checks now run independently. Instructions are bundled English audio and use the same media player as recordings, with a short lead-in for Bluetooth startup. The phone volume buttons control media volume.

In **Sound check**, choose **Play sound through**, then the Tesla output if Automatic is silent. **Report** shows media volume, mute state, connected outputs, selected output, actual last output and errors. Selecting an unavailable speaker raises an explicit error. The selection also applies to the reader. The app does not change system call mode or force loud volume.

**Run step 5** tests voice commands while parked. Speak after the beep. Commands are accepted only in a 4.5-second window, use an exact four-command vocabulary, and reject low-confidence recognition. No command means next. Again repeats the same pasuk; play it plays the reference and reopens the command window (at most five successive replays); stop ends the session. Start/resume still require a tap while parked. This is not continuous voice control. Phone and road-noise accuracy remain unverified.

The APK is larger because its offline voice model is included. No speech recording is uploaded. Vosk/model sources and licenses are in VOICE-NOTICES.md. Phone/Tesla acceptance is still required; desktop checks do not prove car audio works.
