/* ================= what waits for the planner =================
   The commands that draw (aiRun) and the planner are a part of the app that comes a moment later on the website (src/parts.js, docs/parts.md). These are the ways to them that a person starts and
   that also do things of their own in the app: each waits for the part before its first line, and is what it was once the part is there. After the last file that wraps aiSend */
aiSend=partLate('plan',aiSend);
ivGo=partLate('plan',ivGo);
ivDesign=partLate('plan',ivDesign);
aiDesignTurn=partLate('plan',aiDesignTurn);
aiPasteApply=partLate('plan',aiPasteApply);
pinAsk=partLate('plan',pinAsk);
