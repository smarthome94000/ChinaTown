# Task 41 · Park VR Chess online server prototype
Status: local server integration, not deployed or connected to the published Play Online UI.

The live toolbar button is published in commit e991a05622c94b14449e5b248aed4429c2c1a36d. Existing Render service is static, so it cannot run the Socket.IO server. User reported online did not work in Windows; no Windows-specific cause has been established.

## Local test
Run `npm ci`, `node --test test/park-chess-online.test.js`, `npm run build`, `npm start`.
Five independent Socket.IO clients: four chess seats and one spectator; no accounts.
The fifth connection uses HTTP polling; four use WebSockets. Host changes name to one, then two; the other four also rename. All five receive identical snapshots. Each of four active seats executes three legal moves (12 total); spectator and out-of-turn/illegal requests are rejected. Host reconnects with a private resume token and retains seat, name, and board.
Room data resides in process memory and is lost on server restart. The prototype is not a full production load/security test.

## Next actions
Connect the main Play Online button to real guest-room creation, shared invite URL, editable display names, and synchronized board. Keep the existing VR chess menu layout unchanged until approved. Deploy Node server as a Render web service (or equivalent), with exact approved frontend origin in CHESS_ALLOWED_ORIGINS when separate from the game. Do not treat the existing static-site deployment as proof of the server's operation. Then repeat test with independent browser profiles including Windows Chrome/Edge, including connection fallback, refresh/rejoin and 3 legal moves per active seat. No account sign-in.
