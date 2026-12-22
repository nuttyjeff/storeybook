const {chromium}=require('/home/user/storeybook/node_modules/playwright');const fs=require('fs');
const V='/tmp/claude-0/s/000295887725/scratchpad/video';
const DEV=(()=>{const d='/mnt/user-data/outputs';const f=fs.readdirSync(d).filter(x=>/^StoreyBook v.*\.html$/.test(x)).map(x=>d+'/'+x).sort((a,b)=>fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs)[0];return f})();
exports.V=V;
exports.open=async(plan,vp=[1920,1080],o={})=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:vp[0],height:vp[1]},colorScheme:o.scheme||'dark'});await c.addInitScript(()=>{try{const k='osk-prefs',p=JSON.parse(localStorage.getItem(k)||'{}');p.aa3d=true;p.keysAsked=true;localStorage.setItem(k,JSON.stringify(p))}catch(e){}});
 const p=await c.newPage();p.on('pageerror',e=>console.error('PE',e.message));p.on('dialog',d=>d.accept());await p.goto('file://'+encodeURI(DEV)+'#osp-debug');await p.waitForFunction(()=>window.__osp&&window.__osp.S);
 if(plan)await p.evaluate(t=>window.__osp.openPlanText(t,'film.json'),typeof plan==='string'?plan:JSON.stringify(plan));await p.waitForTimeout(500);return{b,p}};
/* install a renderer: shot(cam,target,fov) -> jpeg */
exports.rig=async(p,w,h)=>p.evaluate(([w,h])=>{const T=window.__osp.T3();T.loopWas=T.loop;cancelAnimationFrame(T.raf);T.loop=()=>{};T.renderer.setPixelRatio(1);T.renderer.setSize(w,h,false);T.camera.aspect=w/h;
 window.__shot=(cam,tgt,fov,sh)=>{T.camera.fov=fov;T.camera.near=0.1;T.camera.far=2000;T.camera.position.set(...cam);T.camera.up.set(0,1,0);T.camera.lookAt(...tgt);T.camera.updateProjectionMatrix();if(sh)T.renderer.shadowMap.needsUpdate=true;T.renderer.render(T.scene,T.camera);return T.renderer.domElement.toDataURL('image/jpeg',0.95)};
 const B=new T.THREE.Box3().setFromObject(T.group);return{min:B.min.toArray(),max:B.max.toArray(),kids:T.group.children.length,bg:T.scene.background&&T.scene.background.getHexString&&T.scene.background.getHexString()}},[w,h]);
exports.save=(d,f)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
