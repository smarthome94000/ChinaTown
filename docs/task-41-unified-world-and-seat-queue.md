# Task 41 — one guest session, shared-world-first (2026-12-31)

## Current scope
- Main Play Online and existing Online shortcuts open the same account-free world menu: New Game, Play Online, online player capacity, Create room, player list, display name and Save name, HTTPS invite link and Copy invite, Explore world and Leave room. Invite URL uses worldRoom; one room identity and guest name for the session.
- Guests keep their chosen avatar and share their location and movement; no account/password.
- Remove the Park VR Chess room preview, Create room, player-count selector, separate guest name and invite settings from the live menu.
- Guests entering Park VR Chess use the existing local Freestyle Mode (all four seats). Offline defaults remain unchanged.
- Chess moves are not shared between guests in this phase. The separate chess-server prototype remains a reference, not a second sign-in route.
- Production still requires deployment and five-guest live validation; do not equate local tests with a successful Windows test.

## Deferred follow-up (user explicitly requested later)
- Reuse the existing world guest identity for all chess activities. Do not require another sign-in.
- Maintain a queue of interested avatars and a list of the four player seats.
- Assign each player their own seat, restrict moves to that seat, synchronize the table and lawn boards across clients.
- When a player loses, they leave their seat; make that vacancy visible and invite the next queued guest.
- Keep spectators in the same world. Decide replacement/turn rules with the user before implementing.
