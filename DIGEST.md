# Nightly digest

Newest first. One entry per unattended run.

## 14 Dec 2026, 02:23 run

- **Finished:** no backlog item. The run went to the open work instead: PR 48 (the new book scene the owner asked to merge and put live) could not pass the gate.
- **Found and fixed on the branch:** (1) the book kept drawing when nothing moved; in software graphics each frame blocks clicks. The book now stops drawing after 2 s of stillness, and a software-renderer mode (no dust, flicker or idle motion, at most 15 frames a second) starts on machines without a working graphics card, as the owner's PC was on Windows' Basic Render Driver earlier. (2) a harness change closed other checks' pages; now only after solo checks. (3) the gate prints each check's result as it finishes, and has a diagnose-only input for the book job.
- **Merged:** nothing. **Live:** unchanged (12 Dec release).
- **Blocked:** PR 48's book job on GitHub: single checks take 4 to 12 minutes there; it fails or is cut off at 90 minutes. All other gate jobs pass. Here, on one core with painted textures forced, all 50 book checks pass.
- **Queued for decision:** 1 (how to test the book's heavy checks; see DECISIONS.md).

## 13 Dec 2026, 02:23 run (12 Dec 18:23 UTC)

- **Finished:** the five in-app specialists are scored (A6). Out of 100, specialist on / plain assistant: architecture 88 / 29, electrical and security 88 / 22, mechanical 92 / 34, C&S 89 / 27, QS 55 / 27. Scoring was only valid after the fix below; the first run is discarded.
- **Merged to main:** PR 44, specialists never answered on the preview (a race emptied their list while the AI check was still loading). A test now fails on the old code.
- **On the branch, waiting for the gate:** the book's high-quality path checks its first frame; if it is black it drops to the direct path for good. This is for Safari on a Mac, whose engine drew a black cover in the test kit. With the change the Safari-engine run passes the book; its six other failures are the same as on main.
- **Merged to main after:** PR 45 (the safeguard, these notes) and PR 46. My self-test on the main preview found PR 45's check misfired: it ran during the fade-in, which starts black, so desktop Safari and Firefox would always have got the plain tier. PR 46 runs it after the fade-in. Main preview checked after PR 46: desktop with HTML-in-Canvas high tier, desktop painted path high tier, iPhone painted path low tier as designed; all open and hand over, no errors.
- **Gate:** the book checks ran past their time on five runs. With the misfire gone the high tier stayed on in tests, and GitHub's software graphics could not keep up. Fixed in the tests: behaviour checks use the plain tier; the two looks checks keep the real tier with more time; the book checks now run as a gate job of their own. The full gate now takes about 13 minutes, was 40 and more. One more GitHub job per gate run (about 13 minutes of machine time); nothing on Cloudflare or the API.
- **Seen once, known:** two undo/redo fuzz checks failed once in the robust job (the intermittent redo item in the backlog).
- **Queued for decision:** none.
- **Blocked:** going live with the iPhone book fix (PR 43) and the specialist fix (PR 44) waits for the owner's word. The QS specialist needs work before it is offered (backlog A6b).
- **Not live:** everything since the book release (PRs 43, 44 and this run).

## 12 Dec 2026, 02:23 run: blocked

- **Finished:** nothing. **Merged:** nothing.
- **Why:** the scheduled session had read-only access to the repository. It could not push, run the gate or merge. The task was created without the repository attached with push access.
- **Done in that session only, then lost:** a fix for float noise in the cost total. Redone the next morning in the working session.
- **State:** the scheduled task is paused (owner's approval, 12 Dec) so it does not spend on runs that cannot finish. It needs push access to the repository, or a replacement bound to a session that has it.
- **Cost of the blocked run:** about US$1.90.
