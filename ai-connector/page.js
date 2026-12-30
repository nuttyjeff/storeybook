/* AI Connector: the page an AI's own Connect button opens. It is on StoreyBook's own address, so it can read the link key this browser keeps; when that key is
   not here (another browser) it asks for the 8 letters StoreyBook is showing. It never asks for anything from a person's account with their AI.
   How it asks depends on what is known of the AI (identity.js): one press, one press with a warning, or the letters typed under the AI's address in large type.
   Everything put into it is escaped, its one script runs by a nonce, and it moves on by script (no form is sent) */
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const CSS = `:root{--bg:#f4f5f7;--card:#fff;--ink:#14213d;--mute:#5a6474;--line:#d5dae1;--go:#1f5fbf;--goink:#fff;--bad:#b3261e}
@media (prefers-color-scheme:dark){:root{--bg:#0f1318;--card:#1a2028;--ink:#eef1f5;--mute:#a5afbd;--line:#36404d;--go:#7fb0f5;--goink:#0b1522;--bad:#ff9b92}}
*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:16px}
main{width:100%;max-width:440px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:24px}
h1{font-size:20px;line-height:1.3;margin:0 0 12px}p{margin:0 0 12px}ul{margin:0 0 16px;padding-left:20px}li{margin:4px 0}.m{color:var(--mute);font-size:14px}.b{font-weight:600;letter-spacing:.02em;margin-bottom:16px;color:var(--mute);font-size:14px}
label{display:block;font-weight:600;margin:0 0 6px}input{width:100%;font:600 22px/1.2 ui-monospace,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;padding:12px;border:1px solid var(--mute);border-radius:10px;background:var(--card);color:var(--ink);margin:0 0 6px}
button{display:block;width:100%;min-height:48px;font:600 16px system-ui,-apple-system,"Segoe UI",sans-serif;border-radius:10px;border:1px solid var(--line);background:none;color:var(--ink);margin-top:10px;cursor:pointer}button.go{background:var(--go);border-color:var(--go);color:var(--goink)}button:disabled{opacity:.6;cursor:default}
button:focus-visible,input:focus-visible{outline:3px solid var(--go);outline-offset:2px}[hidden]{display:none!important}.warn{border-left:4px solid var(--bad);padding:4px 12px}.host{font:700 22px/1.3 ui-monospace,Consolas,monospace;overflow-wrap:anywhere;padding:12px;border:2px solid var(--bad);border-radius:10px;margin:0 0 12px}#say{color:var(--bad);margin:12px 0 0}`;
const SCRIPT = d => `(function(){var D=${JSON.stringify(d).replace(/</g, '\\u003c')},$=function(i){return document.getElementById(i)},key='',use=false;
try{key=(JSON.parse(localStorage.getItem('osk-ai-connector')||'{}')||{}).key||''}catch(e){}
var box=$('code'),go=$('go'),say=function(t){$('say').textContent=t||''};
function show(byCode){use=byCode;$('bycode').hidden=!byCode;$('other').hidden=byCode||!key||D.type;$('here').hidden=byCode;if(byCode)box.focus()}
show(!key||D.type);$('other').onclick=function(){say('');show(true)};
box.oninput=function(){var c=box.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,8);box.value=c.length>4?c.slice(0,4)+'-'+c.slice(4):c;say('')};
box.onkeydown=function(e){if(e.key==='Enter')go.click()};
$('no').onclick=function(){location.replace(D.no)};
go.onclick=function(){var b={ask:D.ask};if(use){b.code=box.value.replace(/[^A-Z]/gi,'');if(b.code.length!==8){say('Type the 8 letters StoreyBook is showing.');box.focus();return}}else b.key=key;
go.disabled=true;say('');fetch(D.to,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(r){if(r.to){go.textContent='Connected. Going back…';location.replace(r.to);return}go.disabled=false;say(r.say||'That did not work. Try again.')}).catch(function(){go.disabled=false;say('StoreyBook could not be reached. Check the connection and try again.')})}})();`;
function shell(title, body, nonce, status = 200) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title><style nonce="${nonce}">${CSS}</style></head><body><main><p class="b">StoreyBook · AI Connector (MCP)</p>${body}</main></body></html>`, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY',
      'content-security-policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    },
  });
}
const MAY = { read: 'look at the plan', comment: 'look at the plan and leave comments', change: 'look at the plan, comment and change it' };
export function linkPage({ who, agent, to, no, ask, nonce }) {
  const { kind, app, host, claims } = who, un = kind === 'unknown', A = esc(app), local = kind === 'local';
  const top = un ? `<h1>An AI that StoreyBook does not know wants to see your plan</h1><p>It is at this web address:</p><p class="host">${A}</p>${claims ? `<p>It calls itself “${esc(claims)}”. StoreyBook cannot check that name.</p>` : ''}<p class="warn"><b>Go on only if you started this and you know this address.</b> Whoever runs it will see the plan you have open.</p>`
    : local ? `<h1>Connect an app on this computer to StoreyBook?</h1><p>It calls itself <b>“${A}”</b>. StoreyBook cannot check that name.</p><p class="warn"><b>Go on only if you just started this from an app on this computer.</b></p>`
      : `<h1>Connect ${A} to StoreyBook?</h1>`;
  const it = un ? 'It' : local ? 'The app' : A;
  return shell('Connect an AI to StoreyBook', `${top}
<p>It joins as <b>${esc(agent.name)}</b>${agent.slug === 'main' ? '' : ', one of your agents'}.</p>
<ul><li>${un ? 'It starts as read only. You can let it do more in StoreyBook afterwards.' : `Usually this agent may ${MAY[agent.perm]}. You set what it may do in StoreyBook.`}</li><li>Each change goes into your plan as one step that Undo takes back. StoreyBook can ask you first: that is a switch in its settings. ${it} cannot save, export or delete your files.</li><li>It sees a plan only while you let it, in words and in pictures of what stands on the plan. You can switch the pictures off, or end this, in StoreyBook at any time.</li></ul>
<div id="bycode" hidden><label for="code">Code shown in StoreyBook</label><input id="code" maxlength="9" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX" aria-describedby="say codehelp"><p class="m" id="codehelp">In StoreyBook open the assistant, press Connection, choose your AI${un ? ', or Another app and then Another AI if it is not there,' : ''} and press Show me the steps. The code lasts 10 minutes and works once.</p><p class="warn"><b>Type only the letters on your own StoreyBook screen.</b> Letters somebody sent you would connect your AI to their StoreyBook, and it would follow what theirs says.</p><p class="m">StoreyBook then asks you to allow it. It starts as read only.</p></div>
<p class="m" id="here">Connects to the StoreyBook in this browser.</p>
<button class="go" id="go" type="button">Connect</button><button id="no" type="button">Cancel</button><button id="other" type="button" hidden>StoreyBook is open in another browser</button>
<p id="say" role="alert"></p><p class="m">After this you go back to <b>${esc(host)}</b>.${kind === 'known' ? ` Go on only if you started this from ${A} yourself.` : ''}</p>
<script nonce="${nonce}">${SCRIPT({ to, no, ask, type: un })}</script>`, nonce);
}
export const stopPage = (say, nonce, status = 400) => shell('The AI could not be connected', `<h1>The AI could not be connected</h1><p>${esc(say)}</p><p class="m">Close this page and start again from your AI.</p>`, nonce, status);
