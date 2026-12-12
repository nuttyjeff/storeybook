# Nightly digest

Newest first. One entry per unattended run.

## 13 Dec 2026, 02:23 run (12 Dec 18:23 UTC)

- **Finished:** the five in-app specialists are scored (A6). Out of 100, specialist on / plain assistant: architecture 88 / 29, electrical and security 88 / 22, mechanical 92 / 34, C&S 89 / 27, QS 55 / 27. Scoring was only valid after the fix below; the first run is discarded.
- **Merged to main:** PR 44, specialists never answered on the preview (a race emptied their list while the AI check was still loading). A test now fails on the old code.
- **On the branch, waiting for the gate:** the book's high-quality path checks its first frame; if it is black it drops to the direct path for good. This is for Safari on a Mac, whose engine drew a black cover in the test kit. With the change the Safari-engine run passes the book; its six other failures are the same as on main.
- **Gate:** the first run failed on four book checks timing out on a slow GitHub runner (the same checks pass here in 20 to 50 s; checks the change cannot touch were three times slower too). Re-run started. Added a backlog item to make the book checks lighter.
- **Queued for decision:** none.
- **Blocked:** going live with the iPhone book fix (PR 43) and the specialist fix (PR 44) waits for the owner's word. The QS specialist needs work before it is offered (backlog A6b).
- **Not live:** everything since the book release (PRs 43, 44 and this run).

## 12 Dec 2026, 02:23 run: blocked

- **Finished:** nothing. **Merged:** nothing.
- **Why:** the scheduled session had read-only access to the repository. It could not push, run the gate or merge. The task was created without the repository attached with push access.
- **Done in that session only, then lost:** a fix for float noise in the cost total. Redone the next morning in the working session.
- **State:** the scheduled task is paused (owner's approval, 12 Dec) so it does not spend on runs that cannot finish. It needs push access to the repository, or a replacement bound to a session that has it.
- **Cost of the blocked run:** about US$1.90.
