/* ================= boot ================= */
window.addEventListener('resize',()=>{resize();render()});
/* re-measure whenever the drawing area changes size (tab bar, panels, window), so clicks always land where things are drawn */
if(window.ResizeObserver)new ResizeObserver(()=>{resize();render()}).observe(svg);
if(PHONE()){P.lib=false;P.insp=false}
applyTheme();applyDrawers();renderLib();
