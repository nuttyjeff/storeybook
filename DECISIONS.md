# Decisions waiting for the owner

Newest first. Each entry: the question, the options, my recommendation, and what I did meanwhile. The owner answers in the conversation or by editing this file; answered entries move to the bottom.

## Open

- **11 Dec 2026 · Reference photos in the repository?** The scoring suite judges each build against photos from Wikimedia Commons (CC BY-SA). Options: (a) keep them outside the repository, so unattended runs score without the judge unless they can fetch them; (b) commit them with an attribution file. Recommendation: (b), about 1 MB, properly credited. Meanwhile: (a).
- **11 Dec 2026 · Which model builds in the app?** The shared AI offers Haiku 5.5 and Sonnet 5.5; you have been calling it the Opus agent. Opus is not on the list in the Cloudflare function. Options: (a) stay on Sonnet; (b) add Opus for reference builds, at a higher cost per build. Recommendation: score both with the suite first, then decide on evidence. Meanwhile: (a), nothing changed.

- **11 Dec 2026 · What counts as "close enough" for a reference build?** Options: (a) matches at street-view distance, excluding signage and ornament; (b) a stricter bar you define. Recommendation: (a). Meanwhile: grading to (a).
- **11 Dec 2026 · Wikimedia asks automated clients to identify themselves.** The in-app photo lookup runs from the user's browser, so it identifies as an ordinary browser. If it moves to the server it should carry a contact address. Options: (a) leave it in the browser; (b) server-side with a contact address you choose. Recommendation: (a). Meanwhile: (a).
- **11 Dec 2026 · Documents for the discipline specialists.** Which codes, checklists, room data sheets and cost rates should each discipline be built on? Meanwhile: nothing drafted.

## Answered

- **11 Dec 2026 · Photo lookup on by default?** Yes.
- **11 Dec 2026 · Discipline agents write code?** No: specs, library data and review. Implementers code.
- **11 Dec 2026 · Merge to main without asking?** Yes, on a green gate. Release stays with the owner.
- **11 Dec 2026 · Decisions while the owner is away?** Queue and carry on. Extended the same day: also when the owner is present.
- **11 Dec 2026 · Unattended cadence?** Nightly.
