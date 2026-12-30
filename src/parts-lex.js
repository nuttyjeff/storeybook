/* reads the app as a list of its top statements, so that the build can sort them into parts (src/parts-split.js). It works on what esbuild prints: there every top statement begins at the
   start of a line and nothing is squeezed. esbuild parses all of it again after the sorting, so a line read wrongly here stops the build, it cannot reach the site */
const KEY=new Set('break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof let new null return static super switch this throw true try typeof var void while with yield await async of get set arguments eval undefined NaN Infinity'.split(' '));
const ID=/[A-Za-z_$][\w$]*/y,NUM=/\d[\w.]*(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?/iy,WS=/[ \t\r]+/y;
const FLAG=/^[A-Z][A-Z\d]*_[A-Z\d_]+$/,OPEN=x=>x[0]==='p'&&/^[([{]$/.test(x[1])||x[0]==='tpl'&&x[1][0]==='`'&&x[1].endsWith('${')&&x[1].length>2,SHUT=x=>x[0]==='p'&&/^[)\]}]$/.test(x[1])||x[0]==='tpl'&&x[1][0]==='}'&&x[1].endsWith('`');
/* tokens: [kind, text, at, end]. Kinds: id, num, str, tpl (a template's own text), re, p (a sign), nl */
function lex(s){const T=[],B=[];let i=0,last=null;const put=(k,t,e)=>{const o=[k,t,i,e];T.push(o);if(k!=='nl')last=o;i=e};
  const tpl=()=>{let j=i+1;for(;;){const c=s[j];if(c===undefined)throw new Error('a template that never ends');if(c==='\\'){j+=2;continue}if(c==='`'){put('tpl',s.slice(i,j+1),j+1);return}if(c==='$'&&s[j+1]==='{'){put('tpl',s.slice(i,j+2),j+2);B.push('`');return}j++}};
  while(i<s.length){const c=s[i];WS.lastIndex=i;if(WS.test(s)){i=WS.lastIndex;continue}
    if(c==='\n'){put('nl',c,i+1);continue}
    if(c==='/'&&s[i+1]==='*'){i=s.indexOf('*/',i+2)+2;continue}if(c==='/'&&s[i+1]==='/'){i=s.indexOf('\n',i);if(i<0)i=s.length;continue}
    if(c==='"'||c==="'"){let j=i+1;while(s[j]!==c){if(s[j]==='\\')j++;j++}put('str',s.slice(i,j+1),j+1);continue}
    if(c==='`'){tpl();continue}
    ID.lastIndex=i;let m=ID.exec(s);if(m){put('id',m[0],i+m[0].length);continue}NUM.lastIndex=i;m=NUM.exec(s);if(m){put('num',m[0],i+m[0].length);continue}
    if(c==='/'&&(!last||last[0]==='tpl'&&last[1].endsWith('${')||last[0]==='p'&&!/^[)\]}]$/.test(last[1])||last[0]==='id'&&/^(?:return|typeof|case|in|of|delete|void|throw|new|do|else)$/.test(last[1])||last[0]==='p'&&last[1]==='}'&&T[T.length-1][0]==='nl')){let j=i+1,cl=false;for(;s[j]!=='/'||cl;j++){if(s[j]==='\\')j++;else if(s[j]==='[')cl=true;else if(s[j]===']')cl=false;else if(s[j]==='\n'||s[j]===undefined)throw new Error('a pattern that never ends: '+s.slice(i,i+60))}j++;while(/[a-z]/.test(s[j]||''))j++;put('re',s.slice(i,j),j);continue}
    if(c==='{')B.push('{');if(c==='}'){if(B.pop()==='`'){tpl();continue}}
    if(c==='='&&s[i+1]==='>'){put('p','=>',i+2);continue}if(c==='.'&&s.startsWith('...',i)){put('p','...',i+3);continue}if(c==='?'&&s[i+1]==='.'&&!/\d/.test(s[i+2])){put('p','?.',i+2);continue}
    put('p',c,i+1)}return T}
/* the top statements of what esbuild printed: {file, text, head, names (what it declares), refs (every other word it could mean), sets (names it gives a value to), wraps (those it gives a new value to
   at once, not in a function that runs later), still (nothing runs when it is read: it
   may be moved or left out without a trace)} */
function statements(src,MARK){const T=lex(src),out=[];let cur=[],file='';
  const flush=()=>{if(!cur.length)return;const from=cur[0][2],to=cur[cur.length-1][3],text=src.slice(from,to);if(cur[0][1]===MARK){file=JSON.parse(cur[2][1]);cur=[];return}const L=underFlag(cur,src);if(L)L.forEach(x=>out.push(one(lex(x).filter(t=>t[0]!=='nl'),x,file)));else out.push(one(cur,text,file));cur=[]};
  let line=true,depth=0;for(const t of T){if(t[0]==='nl'){line=true;continue}const col0=line&&(t[2]===0||src[t[2]-1]==='\n');line=false;
    /* after a comment in the middle of a sum esbuild begins a new line: what ends in a sign such as ! goes on there */const e=cur[cur.length-1];if(col0&&!depth&&cur.length&&!/^[)}\]]$/.test(t[1])&&!(e[0]==='p'&&!/^[;)}\]]$/.test(e[1])))flush();cur.push(t);
    if(t[0]==='p'){if(/^[([{]$/.test(t[1]))depth++;else if(/^[)\]}]$/.test(t[1]))depth--}else if(t[0]==='tpl'){if(t[1][0]==='`'&&t[1].endsWith('${')&&t[1].length>2)depth++;else if(t[1][0]==='}'&&t[1].endsWith('`'))depth--}}flush();return out}
/* if(AIC_ON){...}: a statement that only waits for a flag of the app, a name in capitals. How many words stand before its body, or 0 */
function flagged(t){if(!(t.length>6&&t[0][1]==='if'&&t[1][1]==='('&&FLAG.test(t[2][1])&&t[3][1]===')'&&t[4][1]==='{'))return 0;let d=0;for(let i=4;i<t.length;i++){if(OPEN(t[i]))d++;if(SHUT(t[i])&&!--d)return i===t.length-1?5:0}return 0}
/* several statements under one flag, none of which names anything for the next: each stands for itself under the flag, so that each can go where it belongs */
function underFlag(t,src){const n=flagged(t);if(!n)return null;const L=[];let d=0,a=[];for(const x of t.slice(n,-1)){if(!a.length&&/^(?:const|let|var|function|class|async|else)$/.test(x[1]))return null;if(SHUT(x))d--;if(OPEN(x))d++;a.push(x);if(!d&&(x[1]===';'||x[1]==='}'&&a[0][1]==='{')){L.push(a);a=[]}}if(a.length)L.push(a);
  return L.length<2?null:L.map(q=>`if (${t[2][1]}) {\n${src.slice(q[0][2],q[q.length-1][3])}\n}`)}
function one(t,text,file){const h=t[0][1]==='async'?t[1][1]:t[0][1],o={file,text,head:h,names:[],refs:new Set(),sets:new Set(),still:false,wraps:new Set()};
  const open=OPEN,shut=SHUT;
  if(h==='function'||h==='class'){const n=t.find((x,i)=>i&&x[0]==='id'&&!KEY.has(x[1]));o.names=[n[1]];o.still=h==='function'}
  if(h==='const'||h==='let'||h==='var'){/* one after another, parted by the commas outside every bracket */const D=[];let d=0,a=[];for(const x of t.slice(1)){if(!d&&x[0]==='p'&&(x[1]===','||x[1]===';')){D.push(a);a=[];continue}if(shut(x))d--;a.push(x);if(open(x))d++}if(a.length)D.push(a);
    o.still=true;for(const q of D){let e=q.findIndex((x,i)=>x[0]==='p'&&x[1]==='='&&bal(q,i));if(e<0)e=q.length;const L=q.slice(0,e),R=q.slice(e+1);
      if(L.length===1)o.names.push(L[0][1]);else{o.still=false;L.forEach((x,i)=>{if(x[0]==='id'&&!KEY.has(x[1])&&!(L[i+1]&&L[i+1][1]===':'))o.names.push(x[1])})}
      if(!isVal(R)&&!(h==='const'&&L.length===1&&isCalm(R)))o.still=false}}
  function bal(q,i){let d=0;for(let k=0;k<i;k++){if(open(q[k]))d++;if(shut(q[k]))d--}return!d}
  function isFn(R){if(!R.length)return false;let i=R[0][1]==='async'?1:0;if(R[i][1]==='function'){/* the whole of it, not one that is called at once */let d=0,k=i;for(;k<R.length;k++){if(open(R[k]))d++;if(shut(R[k])){d--;if(!d&&R[k][1]==='}')break}}return k===R.length-1}
    if(R[i][0]==='id'&&R[i+1]&&R[i+1][1]==='=>')return true;if(R[i][1]!=='(')return false;let d=0;for(;i<R.length;i++){if(open(R[i]))d++;if(shut(R[i])){d--;if(!d)break}}return!!R[i+1]&&R[i+1][1]==='=>'}
  /* a value that is only written down: a number, a text, a function, or a list or table of these. Reading it runs nothing */
  function parts(R){const L=[];let d=0,a=[];for(const x of R){if(shut(x))d--;if(!d&&x[0]==='p'&&x[1]===','){L.push(a);a=[];continue}a.push(x);if(open(x))d++}if(a.length)L.push(a);return L}
  function ends(R){let d=0;for(let i=0;i<R.length;i++){if(open(R[i]))d++;if(shut(R[i])){d--;if(!d)return i===R.length-1}}return false}
  function isVal(R){if(!R.length)return true;if(isFn(R))return true;const x=R[0];if(R.length===1)return x[0]==='str'||x[0]==='num'||x[0]==='re'||x[0]==='tpl'||x[0]==='id'&&(/^(?:true|false|null|undefined|Infinity)$/.test(x[1])||/^[A-Z][A-Z\d]*_[A-Z\d_]+$/.test(x[1])/* a table of the app, by its name */);if(R.length===2&&x[1]==='-'&&R[1][0]==='num')return true;
    if(x[1]==='new'&&/^(?:Set|Map)$/.test(R[1][1])&&(R.length===2||R[2][1]==='('&&ends(R.slice(2))))return R.length===2||isVal(R.slice(3,-1));
    if(x[1]==='['&&ends(R))return parts(R.slice(1,-1)).every(isVal);if(x[1]!=='{'||!ends(R))return false;
    return parts(R.slice(1,-1)).every(e=>{let i=e[0][1]==='async'&&e[1][1]!==':'&&e[1][1]!=='('?1:0;if(e[i+1]&&e[i+1][1]===':'&&/^(?:id|str|num)$/.test(e[i][0]))return isVal(e.slice(i+2));/* a method */return e[i][0]==='id'&&e[i+1]&&e[i+1][1]==='('&&e[e.length-1][1]==='}'})}
  /* a value worked out from other values by JavaScript's own means, with nothing of the page in it. A bare name is not one: it would keep whatever function stands behind that name at the time */
  function isCalm(R){let d=0;for(let i=0;i<R.length;i++){const x=R[i],p=R[i-1];if(shut(x))d--;if(x[0]==='id'&&!(p&&p[1]==='.')&&/^(?:document|window|location|navigator|localStorage|sessionStorage|store|matchMedia|setTimeout|fetch|S|P|T3|FEAT|feature|\$|\$\$)$/.test(x[1]))return false;if(!d&&x[1]==='('&&p&&(p[1]===')'||p[0]==='id'&&!(R[i-2]&&(R[i-2][1]==='.'||R[i-2][1]==='new'&&/^(?:Set|Map|RegExp)$/.test(p[1])))&&!KEY.has(p[1])))return false;if(open(x))d++}return!R.every((x,i)=>i%2?x[1]==='.':x[0]==='id')}
  /* a statement that only puts something round a function that is there, or adds to a table: {const f=draw;draw=function(){...f...}}. It belongs to what it changes. tied: those names */
  function tie(){let R=flagged(t)?t.slice(5,-1):t.slice();if(R[0][1]==='{'&&R[R.length-1][1]==='}')R=R.slice(1,-1);const L=[];let d=0,a=[];for(const x of R){if(shut(x))d--;if(!d&&x[1]===';'&&x[0]==='p'){L.push(a);a=[];continue}a.push(x);if(open(x))d++}if(a.length)L.push(a);const out=[],mine=new Set();
    for(const q of L){if(!q.length)continue;if(/^(?:const|let)$/.test(q[0][1])){for(const e of parts(q.slice(1))){if(e[0][0]!=='id'||KEY.has(e[0][1]))return null;mine.add(e[0][1]);if(e.length===1)continue;if(e[1][1]!=='=')return null;const v=e.slice(2);if(!isVal(v)&&!v.every((x,i)=>i%2?x[1]==='.':x[0]==='id'&&!KEY.has(x[1])))return null}continue}
      if(q[0][0]!=='id'||KEY.has(q[0][1]))return null;if(q[0][1]==='Object'&&q[2]&&q[2][1]==='assign'&&q[3][1]==='('&&ends(q.slice(3))){const v=parts(q.slice(4,-1));if(v.length!==2||v[0].length!==1||!isVal(v[1]))return null;out.push(v[0][0][1]);continue}
      let i=1;while(q[i]&&q[i][1]==='.'&&q[i+1]&&q[i+1][0]==='id')i+=2;if(!q[i]||q[i][1]!=='='||!isVal(q.slice(i+1)))return null;if(mine.has(q[0][1]))return null;out.push(q[0][1])}return out.length?[...new Set(out)]:null}
  const own=new Set(o.names);let dp=0;t.forEach((x,i)=>{if(shut(x))dp--;const lv=dp;if(open(x))dp++;if(x[0]!=='id'||KEY.has(x[1])||own.has(x[1]))return;const p=t[i-1],n=t[i+1];if(p&&p[0]==='p'&&(p[1]==='.'||p[1]==='?.'))return;/* a key of an object is no use of a name */if(n&&n[1]===':'&&p&&/^[{,]$/.test(p[1])&&p[0]==='p')return;o.refs.add(x[1]);
    if(n&&n[0]==='p'){const m=t[i+2],raw=text.slice(n[2]-t[0][2],n[2]-t[0][2]+3);if((/^=(?![=>])|^(?:[-+*/%&|^]|\*\*|<<|>>>?|&&|\|\||\?\?)=(?!=)|^\+\+|^--/.test(raw)&&!(m&&n[1]==='<')||p&&p[0]==='p'&&/^(?:\+\+|--)$/.test(text.slice(p[2]-t[0][2]-1,p[3]-t[0][2])))){o.sets.add(x[1]);if(lv<2&&(!p||p[0]==='p'&&/^[;{}]$/.test(p[1])))o.wraps.add(x[1])}}});if(!o.names.length)o.tied=tie();return o}
module.exports={lex,statements};
