/* AI Connector: what an agent is. A person gives each of their agents its own address, /api/ai-connector/mcp/<word>, and StoreyBook keeps its name, what it may do and
   which disciplines it works on. The word comes from this list, is the same for everybody and is no password: signing in is still needed, and a sign-in is good for one
   address only. The app holds the same list (AIC_KINDS, src/app/582-ai-connector-agents.js); a check compares the two */
export const PERMS = ['read', 'comment', 'change'];
export const DISCS = ['arch', 'struct', 'mech', 'elec', 'plumb', 'fire', 'cost'];
export const KINDS = {
  main: { name: 'General assistant', perm: 'change', disc: [] },
  arch: { name: 'Architect', perm: 'change', disc: ['arch'] },
  struct: { name: 'C&S engineer', perm: 'change', disc: ['struct'] },
  mech: { name: 'Mechanical engineer', perm: 'change', disc: ['mech', 'plumb', 'fire'] },
  elec: { name: 'Electrical engineer', perm: 'change', disc: ['elec'] },
  pf: { name: 'Mechanical engineer', perm: 'change', disc: ['mech', 'plumb', 'fire'] },
  mne: { name: 'M&E engineer', perm: 'change', disc: ['mech', 'elec', 'plumb', 'fire'] },
  cost: { name: 'Cost consultant', perm: 'comment', disc: ['cost'] },
  review: { name: 'Checking assistant', perm: 'comment', disc: [] },
};
/* '' and 'main' are the general assistant; another of a kind is mne-2 and so on, up to 9 */
export const isAgent = s => s === 'main' || (/^([a-z]+)(-[2-9])?$/.test(String(s)) && s.split('-')[0] !== 'main' && Object.prototype.hasOwnProperty.call(KINDS, s.split('-')[0]));
/* arch-9 is the ready-made facade designer: an address this list always had, so the link object, which is put online apart from the site, needed no new version */
export const agentOf = s => { if (s === 'arch-9') return { slug: s, name: 'Facade designer', perm: 'change', disc: ['arch'] }; const k = KINDS[s.split('-')[0]], n = s.split('-')[1]; return { slug: s, name: k.name + (n ? ' ' + n : ''), perm: k.perm, disc: k.disc.slice() }; };
export const lower = (a, b) => PERMS[Math.min(PERMS.indexOf(a), PERMS.indexOf(b))] || 'read';
/* an agent as the tab sends it, made safe: null when it is not one */
export function cleanAgent(a) {
  if (!a || typeof a !== 'object' || !isAgent(a.slug)) return null;
  const d = agentOf(a.slug);
  return { slug: a.slug, name: String(a.name || '').replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u034f\u061c\u115f\u1160\u180b-\u180f\u200b-\u200f\u2028-\u202e\u2060-\u206f\u2800\u3164\ufe00-\ufe0f\ufeff\uffa0]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) || d.name, perm: PERMS.includes(a.perm) ? a.perm : 'read', disc: Array.isArray(a.disc) ? DISCS.filter(x => a.disc.includes(x)) : d.disc };
}
const NEEDS = { read_plan: 'read', check_plan: 'read', read_pin: 'read', guide: 'read', starter: 'read', comment: 'comment', propose_changes: 'change', design: 'change', requirements: 'change' };
/* may this agent use this tool? design draws floors, and requirements are for a whole building, which are the architect's, so an agent held to other disciplines is not offered it */
export const mayTool = (who, tool) => !!who && Object.prototype.hasOwnProperty.call(NEEDS, tool) && PERMS.indexOf(who.perm) >= PERMS.indexOf(NEEDS[tool]) && !((tool === 'design' || tool === 'requirements') && (who.agent === 'arch-9' || who.disc.length && !who.disc.includes('arch')));
