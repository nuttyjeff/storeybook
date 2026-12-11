# StoreyBook backlog

Ranked. Top unblocked item first. Each item has a "done when". Tick with [x] and the commit or PR when finished. Rules for working this list are in CLAUDE.md.

## Now

- [ ] **Facade proof for ten Singapore buildings.** Done when: a sheet per building shows the real photo, the result before and the result after, each graded match, close or not close, and every "not close" has a named missing function added to this backlog.
- [ ] **Re-run the two that regressed (OCBC Centre, shophouse row) and NTU Gaia** on the build with rooms-on-a-run-of-floors and the floating-floor check. Done when: OCBC is one unbroken tower with side cores, the shophouse row has its tiled roof, Gaia is timber.
- [ ] **Automated checks for rooms on a run of floors and the floating-floor report.** Done when: a smoke check covers both.
- [ ] **Automated checks for balconies, piers, shutter colours and floor colour.** Done when: the facade check in `test/release/checks/smoke.mjs` covers each and the gate is green.
- [ ] **Photo lookup waits for a connection.** Today it looks up photos before finding the passcode is missing. Done when: no request goes to Wikipedia unless the AI is connected.
- [ ] **Floor labels on tall towers (phone).** The labels form their own column beside a 50-storey tower. Done when: labels thin out (every fifth floor, plus top and current) above 20 floors.
- [ ] **Tinted textured facades look muddy.** A colour on timber or brick multiplies into a dark tone. Done when: the chosen colour reads as that colour on every facade.
- [ ] **Pale hairlines at floor joints in distant views.** Done when: a 30-storey coloured facade shows no light lines between floors from any distance.

## Next (from the step-back audit; replace with its ranked plan when it reports)

- [ ] **Run one check by itself.** Done when: `node test/release/runner.mjs --check=<id>` runs that check on a fresh page in under two minutes.
- [ ] **Split app.js into modules that build.js joins.** Done when: the built file is byte-for-byte equivalent in behaviour (gate green, screenshots unchanged) and no module is over about 150 KB.
- [ ] **Shorten the gate.** Done when: a typical change gets a verdict in under 15 minutes.
- [ ] **A score for reference builds.** Done when: a script rates an AI-built building against its photos (massing ratio, storeys, cladding, colour) so runs can be compared without a person looking.

## Later

- [ ] **Agent team.** Role files for the orchestrator, five discipline agents (architecture, electrical and security, mechanical, C&S, QS), implementers, UI/UX, tester and performance. Blocked on: the module split.
- [ ] **Discipline specialists in the in-app AI.** A router picks the discipline; each has its own rules and library. Blocked on: rules approved by the owner (see DECISIONS.md).
