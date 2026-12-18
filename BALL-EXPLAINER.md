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

## Mobile follow-up (18 December 2026)
- Jason observed animation freezes/jumps and incorrect opening direction on a physical phone.
- Mobile/touch animation uses a 30 fps target, capped shell raster resolution and simpler washer meshes only while moving; settled frames retain full detail. Cached trigonometric projection values and removed per-pixel allocations without changing the desktop geometry.
- Opening rotates the intact ball first, then separates the halves along the horizontal axis with opposing twists. Closing brings halves together before the seam rolls back.
- A stable monotonic wall-clock timeline begins with audio playback when available (bounded wait of 450 ms). It no longer jumps between elapsed and media clocks when sound buffers or stalls. The error message remains visible on playback failure. Audio preload is enabled only after opening.
- Repeated local TypeScript, 31 unit tests, 34 static page checks, responsive, keyboard, reduced-motion and axe checks passed. A phone-sized Chromium touch simulation with 4x CPU throttling recorded much lower animation callback times/gaps; this is not a physical iPhone benchmark. Simulated stalled and rejected audio both returned to the assembled ball without errors.
- The physical iPhone retest is still required before production release.

## Clean opening follow-up (18 December 2026)
- Jason reported that the left half appeared to turn and face away as it separated. The split now uses one fixed, level axis for both shells; the shell centres move horizontally and neither shell swivels independently. A small fixed viewing angle shows the open edge without rotating either part during separation.
- Both halves retain the intact sphere's radius, with horizontal spacing fitted to the canvas. The intact ball still turns before separating and the halves close along the same axis before returning to the bowling motion.
- The mobile performance and stable audio timing changes remain intact. Frame-by-frame inspection at 390 CSS pixels showed a level, constant-diameter opening. TypeScript, 31 unit tests, 34 static-page checks, responsive, keyboard, reduced-motion, axe and audio stall/failure checks passed. Physical iPhone visual approval still required.

## Safari duplicate-half follow-up (18 December 2026)
Jason supplied a physical iPhone screenshot showing two right-hand shells and only two visible washers. This is consistent with Safari deferring or reusing the shared mutable offscreen Canvas source. The exact internal browser cause was not independently reproduced; the displayed geometry was confirmed from the screenshot.

The approved clean-opening and bowling paths are now rendered offline into 960×540, 30fps H.264 MP4 clips, with static WebP endpoint posters. The bowling clip contains the original recording transcoded to AAC and synchronised with the original choreography. The existing MP3 remains unchanged for audio-only operation. All assets are local to the website. The client no longer draws the ball on Canvas at all; native inline video handles frame presentation. While a clip plays, repeated taps are ignored; sound can be muted independently. Reduced motion uses static posters and audio-only playback. A failed or prolonged loading attempt settles to the correct static state and offers the audio-only control. No runtime dependencies, paid services, tracking or external media calls were added. The offline renderer source remains available for future changes; its optional rendering script uses Playwright, Chromium and FFmpeg, not required to build or visit the website.

The two clips total 667,039 bytes, and the two posters 276,644 bytes before HTTP delivery. Video uses metadata preload; actual fetching is browser-controlled. The opening clip and final poster were visually inspected: distinct left and right shells, all four washers, same pitch and level fixed opening axis. TypeScript, 31 unit tests, 34 static-page checks passed; touch-sized Chromium played three complete open/close cycles, mute/unmute, independent audio, reduced motion, responsive widths and axe scans. A simulated media failure correctly produced the open poster and audio-only functionality. Standalone inline video test also played both clips. Actual iPhone Safari acceptance and physical screen-reader testing are still required.
