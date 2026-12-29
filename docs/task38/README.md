# Task 38 · Manual C01 release
Use the full game commit f45aaffc92e79803a5db2a038f650c61967800a4 in smarthome94000/ChinaTown. The transfer ZIP is supplemental. It contains only changed code, test materials and references.

Verify chinatown-c01.onrender.com and the linked repository in Render. Save the previous live SHA. Check the diff for unrelated changes. Main also deploys to 94108 so avoid merging there. Run npm install, npm test and npm run build, then npm start for a local walkthrough. Check the tower from Clay and Montgomery in both lighting modes. Only isolated geometry and window tests have passed so far.

In the C01 Deploys page select Manual Deploy → Deploy a specific commit. Paste the SHA above and choose Deploy Commit. This disables automatic deployments. Verify the live tower, collisions, streets and night lighting. Restore the prior SHA if needed. See https://render.com/docs/deploys and issue #2.

## Restore Auto-Deploy for C01 only
After the manual release, confirm the service URL is https://chinatown-c01.onrender.com/ and the linked branch includes the approved tower changes. Otherwise the next push could replace the tower. If the branch lacks those changes, pause and resolve the branch mismatch first. In C01 Settings, set Auto-Deploy to **On Commit**, save and reopen Settings to verify. Leave 94108 and Task 21 untouched.
