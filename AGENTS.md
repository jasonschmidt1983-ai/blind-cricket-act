# AGENTS.md: blind-cricket-act (blindcricket.com.au)

Current as of 2026-12-08. This repo is the public Blind Cricket ACT
website. Jason is President of Blind Cricket ACT and ACT Team Manager.
Live: https://blindcricket.com.au

## Read the brain first

Jason's shared brain holds the rulebook, brand rules, project state and
gates for both of his AIs (Claude Code and Donut).

- Brain repo: https://github.com/jasonschmidt1983-ai/ui-ux-pro-max-skill
  (a rename to `the-brain` was deferred by Jason on 2026-12-08; GitHub
  redirects the old address after a rename, so this link keeps working)
- Local clone: look for a sibling folder named `ui-ux-pro-max-skill` or
  `the-brain` next to this repo. Read its `AGENTS.md` and `HOME.md`
  first, then `context/blind-cricket-act.md`,
  `context/accessibility.md` and `context/projects.md` (website
  section), and run `checklists/before-building.md`.
- If the brain plugin is installed, use the `brain` skill at the start
  of the task and the `brain-log` skill at the end.
- If no brain clone is available, follow the guardrails embedded below,
  and ask Jason for the brain path before relying on any decision that
  lives in the brain. Do not guess it.
- Current state (members area status, open questions, pending fixes)
  lives in the brain, not in this file. Verify anything older than 30
  days before acting on it.

If this file and the brain disagree, the stricter guardrail wins for
this repo, and the brain gets corrected with a log entry.

## Site facts

- TypeScript and React site, published from `docs/` on GitHub Pages.
  Content lives in `shared/siteData.ts`.
- Accessibility target: WCAG 2.2 AA. Target, not certified. Never claim
  certification.
- The contact page opens a draft addressed to BlindCricketACT@gmail.com.
- No phone number is listed on the site (removed 2026-12-04 at Jason's
  request). Do not add one back.
- Squad name spellings: Mathew Kent, Sherrie Harris, Courtney Webeck.
  Use them exactly everywhere.
- Voice for club work: warm, community-focused, practical, persuasive.

## Brand and design guardrails

Official club colours (club colour sheet, read 2026-12-07):

- Dark navy `#002855` (primary), Navy `#003A70`
- Gold `#FFC72C` (accent), Orange gold `#FF9E1B`
- Muted blue `#7FA9AE`, Bronze `#AC8400`, White

- Gold `#FFC72C` on white is 1.56:1. Gold must never be text on light
  backgrounds. Compute every text and background contrast pair before
  shipping: 4.5:1 body text, 3:1 large text and essential graphics.
- The audible ball and sound waves are the club's recognisable
  elements. Keep them in visual work.
- Real uniform photos over stock imagery. No AI faces.
- Visual ideas must work by ear as well as by sight. A visual-only
  hero was rejected for this reason.
- Every interactive element shows a visible focus ring that does not
  rely on colour alone. Touch targets at least 44 by 44 CSS pixels.
- Never carry information by colour alone. Status and errors also
  differ by label, icon or position.
- Respect reduced-motion settings. No looping animation on things
  that are not live.

Audit findings, not standing rules: the 2026-12-07 Unslop audit found
light slop, polish mode, and suggested sentence-case labels at 13px
instead of tiny uppercase labels, two hero buttons instead of three,
upright gold instead of italic gold, spacing snapped to one scale, and
surface or underline hover instead of lift and zoom. Treat these as
proposals for Jason to approve, not as decisions already made.

## Members area and money

- Decision (2026-12-05): a Supabase members area (login, private
  document library, admin-only uploads) as a pull request for Jason's
  review. Stripe is not approved. Do not add payments without a fresh
  decision from Jason.
- Open questions live in the brain (fresh club Supabase project or
  reuse, who gets access first). Check the brain before building.
- Club ABN 32 529 771 078. The club is not a deductible gift
  recipient. Never promise tax deductibility to sponsors.
- Sponsorship prices in the prospectus were assistant-suggested, not
  set by Jason. Verify board-confirmed prices in the brain before
  quoting any figure externally.

## Skills for this repo

- `unslop`: design audit and polish, with the club colours and the
  gold-on-light ban built in.
- `a11y-architect`: accessibility review and component design.
- `ponytail`: smallest complete change.
- `brain` and `brain-log`: load context at the start, log at the end.
- `humanizer`: prose that sounds AI-written. Emails still follow
  `natural-australian-email`.
- `natural-australian-email`: any email or message draft.

## Testing

- Test in a real browser before Jason sees it. Playwright MCP (brain
  `mcp/playwright.md`): snapshot each page, check heading order, link
  names and form labels; screenshot for design checks. Keep
  `browser_run_code_unsafe` off.
- Keyboard: tab through the whole flow. Focus is always visible, order
  matches reading order.
- Zoom to 200 percent: nothing clipped, nothing overlapping, no
  sideways scroll for reading.
- One screen reader pass (VoiceOver or TalkBack) on a real phone
  before calling anything accessible. State what was tested and what
  was not.
- Verify GitHub write access to this repo before promising a push.
  Access was unconfirmed at 2026-12-07. If a push is refused, keep the
  finished files unchanged and tell Jason the access step needed.

## Standing rules (summary, brain AGENTS.md wins)

- Show Jason the exact draft, artifact or link before any external
  send, post, push, purchase or sign-up. Wait for an explicit yes
  naming that action. Facebook posts are always shown before posting
  or scheduling.
- State the exact cost before paid generation, purchases or sign-ups.
  Default is free.
- Verify before asserting. Read the branch, pull request or live page
  back before reporting anything as done.
- Include a link with every recommendation, and a picture where
  possible. Jason is dyslexic and visual. Text stays clear, direct and
  quick to skim. Show the live site or a working demo, not only the
  repository.
- Australian spelling, plain English, active voice. No em dashes in
  emails.
- Picture descriptions go at the bottom of Blind Cricket social posts
  and emails that include images, not on images sent to Jason himself.

## After the work

Verify the result by reading it back, report only the confirmed state,
then log it in the brain with `brain-log`: update
`context/projects.md`, add a dated `log/` entry, refresh `HOME.md`.

## Public interface review before every change

Review each design and code change against the current ui-ux-pro-max-skill
repository. Read context/design.md, context/accessibility.md and
context/blind-cricket-act.md. Use UI UX Pro Max and Unslop alongside the
accessibility guidance. Review the actual rendered experience.

- Compare desktop and mobile screenshots. Check photography, crop, hierarchy,
  spacing, readability and club colours. Keep controls clear of the content.
- Check the same task by ear and keyboard. Cover focus order and return,
  labelled actions, status messages, meaningful image descriptions and sound
  alternatives. Test reduced motion, colour modes, 200% zoom and 320px reflow.
- Run the automated tests, page checks and accessibility scans. Record
  findings, fixes and remaining manual checks with preview links before
  requesting a push. A clean scan alone cannot establish WCAG conformance.
- Keep the website email-only for enquiries. Never re-enable the old
  Web3Forms integration or send test messages to personal accounts.
