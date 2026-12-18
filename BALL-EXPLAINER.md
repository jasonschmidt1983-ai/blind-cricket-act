# Homepage audible ball explainer

Review branch: feature/audible-ball-explainer. No production merge or deployment.
The approved animation is embedded in the homepage's existing “How blind cricket works” section, moved above involvement. The hero links to the section. Audio-only listening remains available separately.

## Provenance and security
- Native Canvas and existing React components. No package, lockfile, server, form or analytics changes. No third-party scripts or external media calls added.
- The existing club recording is reused without editing (SHA-256: aa48528029fdb4542e75a16b371b3759a061f27c673505ae32dcd0b0613e5341).
- The pitch and two preparatory mascot poses were generated for this approved club animation. The strike poses derive from the supplied club logo animation. The ball interior is illustrative, not a verified manufacturing diagram.
- New WebP images total approximately 242 KiB; the pitch is lazy-loaded and the batter is loaded when the explainer is opened.
- Motion and sound start only on activation. Reduced motion replaces movement with static states; audio is independently stoppable. Animation/audio stop when a tab is hidden; no loop.

## Review and testing
- TypeScript, 31 existing unit tests, production static build, and 34 generated-page checks passed.
- Chromium: homepage order, hero anchor, canvas, keyboard open, closing started real audio, return to rest, audio stop and reduced motion.
- No horizontal overflow at 320, 390, 768 and 1280 CSS px; 44px control targets; 200% website text-size checks in three alternate contrast themes.
- axe-core explainer scans: no reported violations in default, high, negative and light themes. No JavaScript page errors in the tested flow.
- Browser audio playback was verified in muted headless Chromium; audible output was not independently listened to. Browser checks are local, not a live deployment; physical-phone VoiceOver/TalkBack and real-device audio/performance remain outstanding. WCAG 2.2 AA is a target, not a certification.
- Reconciled with merged public-enquiries PR #8 on 18 December 2026. The enquiry, sponsorship and footer changes are preserved; all non-home static page markup matches the merged website except for regenerated bundle filenames. Build and browser checks were repeated. If main advances again, resolve and rebuild before merging.
