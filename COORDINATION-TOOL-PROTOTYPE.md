# BCACT Coordination Tool — Prototype

This branch contains an early browser-based prototype for a separate Blind Cricket ACT coordination tool. It does not replace the public club information website.

## Preview route

Run the existing project locally with `pnpm dev:static` and open `/coordination-preview/`.

The prototype demonstrates:
- Club coordination dashboard and navigation.
- NCIC tournament workspace.
- Reusable match-day run sheet.
- Role-specific views for manager, coach, player and support staff.
- Editable match-day times, task descriptions and headings in the local preview.
- Training/events, teams/squads, travel/logistics and announcements sections.

## Important boundaries

- This is a visual and interaction prototype only. The role selector is a preview control, **not authentication or access control**.
- No real member accounts, player records, classifications, medical information, emergency contacts, travel identifiers or private messages are included.
- No documents or files are uploaded or stored.
- The current preview does not persist edits or send notifications.
- Do not enter real personal or sensitive information into this prototype.
- Do not deploy it as a live member service until authentication, authorisation, secure data handling, hosting and privacy settings have been implemented and tested.

## Product principles

1. This is a coordination and collaboration tool, not a document repository.
2. Keep personal and sensitive information out; use minimum operational information only.
3. Simple, invitation-based sign-in for the eventual live service.
4. Managers and coaches see the complete operational run sheet.
5. Players see a clear itinerary and expectations, not task checkboxes or completion tracking.
6. Players should be able to focus on cricket rather than continually checking their phones.
7. NCIC management, travel coordination, team lists and selection workflows are first-release requirements.
8. Build for mobile, tablet and desktop, with accessibility as a core requirement.

## Next implementation stages

1. Confirm the access model and hosting arrangement.
2. Implement secure sign-in and role-based authorisation on the server (not just a client-side role selector).
3. Add persisted events, announcements, squads and NCIC fixture/run-sheet records.
4. Add manager publishing so player-facing itineraries are generated from the same master run sheet.
5. Add notifications and test with screen readers, keyboard navigation and mobile devices.
