/* smoke checks: the key sets and the Shortcuts dialog. Each check gets its own fresh page (see the folder runner in ../smoke.mjs) */
export const checks=[
/* the last audit leftovers (3 Dec 2026): the Shortcuts dialog shows the key set in use. Moved here from smoke.mjs (auditLeftovers) */
{id:'s-keys-dialog-set',name:'Shortcuts dialog: with SketchUp keys it shows S Scale, M Move, R Room (Rectangle), Q Rotate and Ctrl K for Search; with StoreyBook keys it shows S Search and R Rotate',
  open:{hash:'#osp-debug-su',sample:false},
  run:async(pg,{ev,devFile})=>{let d={};
    try{await pg.waitForTimeout(400);
      d=await ev(pg,()=>{const o=window.__osp;document.querySelector('#m-keys').click();const k=l=>{const e=[...document.querySelectorAll('#keys-body .kb-key')].find(x=>x.querySelector('.kb-cap').textContent===l);return e&&e.querySelector('.kb-act')?e.querySelector('.kb-act').textContent:null};const su={S:k('S'),M:k('M'),R:k('R'),Q:k('Q'),combos:document.querySelector('#keys-body .kb-cols').textContent.includes('Ctrl K')};
        document.querySelector('#keys-modal').hidden=true;return su});
      await pg.goto(devFile().replace(/#.*$/,'')+'#osp-debug',{waitUntil:'load'});await pg.reload();await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(400);
      d.sb=await ev(pg,()=>{document.querySelector('#m-keys').click();const k=l=>{const e=[...document.querySelectorAll('#keys-body .kb-key')].find(x=>x.querySelector('.kb-cap').textContent===l);return e&&e.querySelector('.kb-act')?e.querySelector('.kb-act').textContent:null};return {S:k('S'),R:k('R')}})}catch(e){d.err=String(e).slice(0,200)}
    return {pass:!d.err&&d.S==='Scale'&&d.M==='Move'&&/^Room/.test(d.R||'')&&d.Q==='Rotate'&&d.combos&&d.sb&&/^Search/.test(d.sb.S||'')&&d.sb.R==='Rotate',detail:d}}},
];
