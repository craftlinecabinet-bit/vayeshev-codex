# First test app — verification status

Prepared November 30, 2026. This is an independent Codex build, not a change to Claude's app.

Local checks passed: TypeScript and production web build, Android release compilation, release lint (zero errors, non-blocking template/dependency/icon warnings), and three focused native unit tests for safe playback ranges and the exact three-second WAV header. The signed APK passes Android v2 signature verification. Package and display-name inspection confirm the separate app identity. ZIP integrity passes, and no MP3, WAV or signing-key files are in the APK.

Browser-only review: the preview loads, the Hebrew pasuk renders, Diagnostics navigation succeeds, and a 390-pixel viewport has no horizontal overflow. This does not test the native audio bridge.

An independent reviewer inspected only the APK, build/check outputs and README. Findings: artifact ready for phone testing, but Step 0 is not verified end to end. The reviewer found a missing release link in the installation instructions; the README now includes it. The reviewer did not test sound or microphone hardware, nor independently compare Claude's signing certificate.

The source MP3 has been checked locally for exact size, SHA-256 and duration. Local speech analysis identified the first pasuk, but its boundaries remain provisional until Michael listens. The UI allows adjustment and reports that confirmation is pending.

Pending on Michael's Android phone: installation alongside Claude's app, reference playback, permission handling, three-second recording and audible replay, reopen/offline persistence, Copy report, and actual input/output routing. Pending in his parked Tesla: all sounds heard over media Bluetooth, microphone input from the phone, and no switch to call mode. Do not label these passed before Michael confirms.

Full trainer features are intentionally gated on those first phone results.
