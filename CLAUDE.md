# StoreyBook: notes for Claude

## Who uses it

All StoreyBook users come from a SketchUp background (owner's statement, 8 Dec 2026). When designing or changing a
feature, make it look and behave the way SketchUp does wherever that is sensible: tools, keys, axes and origin, colours
(red x, green y, blue z), selection, measurements box, wording. When StoreyBook must differ from SketchUp, say so to the
owner and explain why before building it.

## Every merge to main or release comes with a "what changed" summary

Whenever something is merged or pushed to main or to release (owner's rule, 9 Dec 2026), give the owner a summary of
what changed since the previous main or the previous release: features, changes in behaviour, bug fixes, and anything
that changes cost or settings (Cloudflare, API). Work it out from the commits between the two points, not from memory.

## Every push to main comes with a "what to test" list

Whenever something is merged or pushed to main (owner's rule, 8 Dec 2026), give the owner a breakdown of what is new in
that push so they can test it: every new feature, every change in behaviour, and every bug fix (so they can check it is
fixed). For each item say where to find it and what to do to see it working. Include it with the merge prompt and again
once the merge is done.

## Working without the owner (owner's rules, 11 Dec 2026)

The owner wants work to continue while they are away. These replace "always prompt me" for the cases they name.

- **Backlog.** `BACKLOG.md` is the ranked list of work. Take the top item that is not blocked, finish it end to end (build, checks, pull request), tick it off, then take the next. Add items you find; do not reorder the owner's ranking.
- **Decisions are queued, not blocking.** When a choice comes up that is the owner's to make, write it in `DECISIONS.md` (what, the options, your recommendation, what you did meanwhile), take the reversible default where there is one, and carry on with other work. Ask live only when the owner is in the conversation.
- **Merge to main on a green gate.** When every job of the full GitHub gate passes on the pull request's head commit, merge it to main without asking, then give the owner the "what changed" and "what to test" lists. Main only feeds the preview site.
- **Release is the owner's.** Never merge or push to `release` (the live site) without the owner's approval in that conversation.
- **Never without the owner:** inventing building-code or cost rules (draft from cited public sources and queue for approval), handling keys or the passcode, changing Cloudflare settings or spending limits, deleting user-facing features.
- **Nightly run.** A scheduled session runs once a night. It works the backlog under these rules and ends by writing a short digest at the top of `DIGEST.md`: what it finished, what it merged, what is queued for decision, what is blocked and why.
- **Test it yourself first (owner, 11 Dec 2026: "why can't you test it instead of have me test it?").** After a merge to main, run the "what to test" list yourself: the real controls on a desktop screen and an emulated phone, and real AI builds on the preview where the item needs the AI. Report each item as pass or fail. Give the owner only the items you cannot do: real Safari on a real iPhone or iPad, and anything a throttle or missing key blocks. Say which those are and why.
