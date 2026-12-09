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
