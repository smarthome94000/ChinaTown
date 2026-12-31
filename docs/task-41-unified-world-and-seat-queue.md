# Chinatown C.0.1 — Task 41 online world handoff
Checkpoint: December 31, 2026 (Pacific time). Production code and the room backend are published; Windows UI verification remains outstanding.

## Approved design
- One anonymous guest session for the whole city. No accounts, passwords, or second chess sign-in.
- Main toolbar **Play Online**, directly before VR, opens the shared-world menu. The existing Online shortcut opens the same menu, not a different session.
- Menu order: New Game, Play Online, Online players capacity selector, Create room, room status, Player list, Display name (Guest 1 etc.) and Save name, Invite link and Copy invite, Explore world, Leave room.
- New Game prepares a fresh room setup; Create room creates and joins a unique world. Play Online joins the public world or a received invite. Player capacity defaults to five; selectable values: 2, 3, 4, 5, 8, 12, 16, 24, 32. Invite URLs use the worldRoom query parameter.
- Guests retain their chosen avatar and relay location, orientation, stance and visibility. Names and roster are shared. No real personal information is required.
- Park VR Chess has no separate Play Online, Online players, Create room, guest name or invite settings. Online guests entering the park use local Freestyle (all four seats); offline automatic AI and existing offline choices remain unchanged. Chess moves are NOT synced between guests in this phase. Table and lawn boards remain mirrored within a local client.
- The separate chess-server prototype is retained for future work, not a second sign-in system. Do not reactivate its preview.

## Reproducible production checkpoint
Repository: https://github.com/smarthome94000/ChinaTown
- Frontend main code commit: e3952176d3de5a01b6e9ee35e8499ff4094d7221 (merged PR #5); preceding removal/guest integration commit aa7c924521c5adf168a11d65fb3e33244ba94937 (PR #4).
- Render static site: chinatown-C01, srv-dcndr16c6qcc73d3b38g, https://chinatown-c01.onrender.com/
- Live static deploy: dep-dcrdni68bjmc739cpkn0, code commit e3952176d3de5a01b6e9ee35e8499ff4094d7221.
- Static build: npm ci && npm test && npm run build; publish dist; branch main; automatic deploy off.
- Room-server branch: task41-guest-room-server-prototype. Live backend commit: 276e1d4c922e87926d7f1b6213d47ae55c764aed.
- Render web service: chinatown-chess-rooms, srv-dcrdiltckfvc73adqhjg, https://chinatown-chess-rooms.onrender.com
- Live backend deploy: dep-dcrdmpuq1p3s73cu01o0. Free Node web service, build npm ci; start npm start; automatic deploy off.
- Browser API uses the approved frontend origin via CORS; production relay is configured by public/online-relay.js. Do not change the existing Cyber Chess reference service.
- All 11 local changed/new project files were compared by Git blob SHA against main and matched before this documentation-only update. Both Render deploy statuses independently rechecked as live. This doc update intentionally does not require restarting either service.

## What was verified
- Full local suite: 318 passed, zero failed; npm run build passed.
- Local five-guest relay: unique identities, movement and avatar sync at three steps, name broadcast, room capacity, room isolation, replacement on departure.
- Live HTTPS relay: CORS preflight 204; five separate guest sessions joined one invite room. Renamed two as one and two; verified both names in every roster, sixth join rejected; all guests saw every other guest's coordinates after all three movement rounds. Test guests were cleaned up. Initial slow sequential test hit session expiration; rerun with concurrent requests passed.
- Published index / game.js inspected at live URL, with full world menu controls and guest Freestyle entry present.
- Cloud browser opened the live 3D page but its accessibility inspection timed out while loading; native Windows Chrome/Edge interactive verification was not completed. The five live sessions were API clients, not five rendered browser avatars. Do not label this a complete end-to-end Windows UI or chess test.

## Key source and tests
- public/index.html, public/game.js, public/style.css: toolbar, room menu, roster, name/edit, invite, guest activity routing.
- public/online-relay.js, public/guest-online.js: HTTPS endpoint selection, guest session and peer avatar rendering, periodic sync, join/create/name/leave.
- guest-online.mjs, serve.mjs: server-side room and guest relay. Server branch also contains park-chess-online.mjs and socket.io chess prototype.
- public/park-vr-chess-table.js: local board and online guest Freestyle entry; default offline AI preserved.
- test/guest-online-five.test.js, test/task41-play-online-toolbar.test.js, test/park-vr-chess.test.js, test/task41-park-ai-default.test.js.
- Review docs/task-41-online-server-prototype.md on the server branch for the separate chess prototype. It is not connected to the published chess UI.

## Limitations and first next steps
1. Windows Chrome/Edge: refresh the published site after the game loads, open Play Online, choose avatar/capacity 5, create room, set name, copy link, join from four other independent sessions; check roster, actual rendered avatars, walking and three movement updates. Test leave, invite, public versus invite isolation and going offline.
2. Room sessions currently use in-memory state (15-second inactive guest expiry, empty private room expiry after five minutes, maximum 32 simultaneous server sessions). Free web service may cold-start. Long delays/background tabs or reloads can require rejoining. No persistence or production-scale capacity guarantee. Investigate robust retry/reconnection and expiry if Windows clients disconnect.
3. Only after the shared world is reliable, implement the deferred chess queue. Do not create another sign-on.

## Deferred next phase (explicitly saved for later)
- Use the same authenticated anonymous world guest identity, same room and roster; do not ask a guest to sign in again.
- Maintain a playable list/queue of interested avatars and four seats (North, East, South, West). Each assigned player controls only their own seat.
- When a player loses, they leave their seat; publish that vacancy and offer the next queued guest the seat. Spectators stay within the same world.
- Agree on seat replacement/turn rules with the user before implementation. Synchronize the authoritative board, table/lawn surfaces, moves and turn order across clients. Preserve offline AI mode and local Freestyle functionality.
- Test with four active guests and one spectator; three legal moves per active seat; names, illegal move rejection, disconnects and seat vacancies. Prototype local chess tests passed previously, but no live integrated chess claim.
