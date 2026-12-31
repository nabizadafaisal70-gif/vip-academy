/* iMe-measured snow (frames from Mohammad's iMe videos, 2026-12-31):
   shaped flakes ~6-17px diameter, medium flakes fall ~40 css px/s,
   ~15 flakes per 512x124 css band. Fall speed scales with size
   (~23px/s small to ~45px/s large), 80 mobile / max 170 desktop,
   flakes gently fade in/out as in iMe. Light: grey-blue shapes+dots;
   dark/blue: white. Background only, pointer-events none.
   Layering (2026-12-31): main canvas sits in the fixed .fx layer
   (z-index:-1) for the page background. Opaque panels (blue courses
   panel .cr-panel/.cr-dp and the blue footer) would cover that layer,
   so each gets its own canvas inside the panel: above the panel
   background, below its content (panel children are z-index:1),
   so snow falls behind the text on blue too. Panel layers animate
   only while on screen. Opaque full-screen overlays (.vf-ov
   certificate verification, #aiv AI view, #egp grammar page) cover
   the page layer the same way, so each gets a fixed canvas inside
   the overlay: above its background, below its content, visible
   throughout its scroll, animating only while the overlay is open. */
(function(){"use strict";
if(Date.now()>new Date("2027-03-01T00:00:00+04:30").getTime())return;
/* Winter: hide site rising gold dots (.dot) so only snowfall shows;
   auto-restores 2027-03-01 when this script stops running. */
var gs=document.createElement("style");gs.textContent=".dot{display:none!important}";document.head.appendChild(gs);
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var LIGHT=[118,138,163],WHITE=[255,255,255];
function rnd(a,b){return a+Math.random()*(b-a)}
function make(L,any){var shape=Math.random()<0.45;
var f={x:rnd(0,L.W||innerWidth),y:any?rnd(0,L.H||innerHeight):rnd(-10,-2),shape:shape,
r:shape?rnd(3.0,7.5):rnd(0.8,2.0),vy:0,sway:rnd(2,6),phase:rnd(0,6.283),pulse:rnd(0,6.283),pulseSpeed:rnd(0.25,0.6),
swaySpeed:rnd(0.15,0.4),drift:rnd(-1,1.5),spin:rnd(-0.08,0.08),rot:rnd(0,6.283),
a:shape?rnd(0.45,0.7):rnd(0.3,0.5),fade:rnd(0.75,1),
rgb:(L.fixed||LIGHT).slice(),target:L.fixed||LIGHT};f.vy=(f.shape?10+f.r*4.5:rnd(16,36))+rnd(-3,5);return f}
/* Sample the background under a flake (staggered, a few flakes per
   frame) and pick white over dark/blue sections, pale over light. */
function sample(f){try{
var els=document.elementsFromPoint(f.x,f.y);
for(var i=0;i<els.length;i++){var el=els[i];if(el.tagName==="CANVAS")continue;
var bg=getComputedStyle(el).backgroundColor;
var m=bg&&bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
if(m&&(+m[4]===undefined||+m[4]>0.05)){
var lum=(0.2126*m[1]+0.7152*m[2]+0.0722*m[3])/255;
f.target=lum<0.55?WHITE:LIGHT;return}}
}catch(e){}}
function draw(L,f,al){var x=L.x,col="rgba("+Math.round(f.rgb[0])+","+Math.round(f.rgb[1])+","+Math.round(f.rgb[2])+","+al+")";
x.fillStyle=col;x.strokeStyle=col;
if(!f.shape){x.beginPath();x.arc(f.x,f.y,f.r,0,6.283);x.fill();return}
x.save();x.translate(f.x,f.y);x.rotate(f.rot);x.lineWidth=0.9;x.lineCap="round";
for(var i=0;i<6;i++){x.save();x.rotate(i*Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-f.r);
x.moveTo(0,-f.r*0.6);x.lineTo(-f.r*0.3,-f.r*0.85);x.moveTo(0,-f.r*0.6);x.lineTo(f.r*0.3,-f.r*0.85);
x.stroke();x.restore()}x.restore()}
function step(L,dt,tick){var x=L.x;x.clearRect(0,0,L.W,L.H);
for(var i=0;i<L.flakes.length;i++){var f=L.flakes[i];
f.y+=f.vy*dt;f.phase+=dt*f.swaySpeed;f.pulse+=dt*f.pulseSpeed;f.x+=(Math.sin(f.phase)*f.sway+f.drift)*dt;f.rot+=f.spin*dt;
if(f.x<-12)f.x=L.W+10;if(f.x>L.W+12)f.x=-10;
if(!L.fixed&&(tick+i)%45===0)sample(f);
for(var k=0;k<3;k++)f.rgb[k]+=(f.target[k]-f.rgb[k])*Math.min(1,dt*1.6);
var p=f.y/(L.H+20),al=f.a*(0.6+0.4*Math.sin(f.pulse))*(p>f.fade?Math.max(0,1-(p-f.fade)/(1-f.fade)):1);
if(f.y>L.H+12||(al<=0&&p>f.fade)){L.flakes[i]=make(L,false);continue}
draw(L,f,al)}}
function layer(canvas,fixed){return{c:canvas,x:canvas.getContext("2d"),W:0,H:0,flakes:[],fixed:fixed||null,visible:true}}
/* iOS-safe canvas sizing: Safari purges page content when total
   canvas pixels grow too large, so touch devices render at DPR 1
   and every canvas is capped at ~1.6M backing pixels. */
var TOUCH=window.matchMedia&&matchMedia("(pointer: coarse)").matches;
function size(L,w,h,count){var dpr=TOUCH?1:Math.min(devicePixelRatio||1,1.5);
var px=w*h*dpr*dpr;if(px>1600000)dpr*=Math.sqrt(1600000/px);
L.W=w;L.H=h;L.c.width=Math.max(1,Math.round(w*dpr));L.c.height=Math.max(1,Math.round(h*dpr));
L.x.setTransform(dpr,0,0,dpr,0,0);
while(L.flakes.length<count)L.flakes.push(make(L,true));L.flakes.length=count}
/* Main page-background layer in .fx (behind everything). */
var host=document.getElementById("fx")||document.body;
var mc=document.createElement("canvas");mc.setAttribute("aria-hidden","true");
mc.style.cssText=host.id==="fx"?"position:absolute;inset:0;width:100%;height:100%;pointer-events:none":"position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1";
host.appendChild(mc);
var main=layer(mc,null),layers=[main];
function sizeMain(){size(main,innerWidth,innerHeight,innerWidth<640?60:Math.min(170,Math.round(innerWidth*innerHeight/7500)))}
/* Panel layers: canvas inside each opaque panel, above its
   background, below its content. Footer is always blue (white
   flakes); courses panel is blue in dark mode, cream in light. */
var panels=[];
function panelColour(el){return el.tagName==="FOOTER"||document.documentElement.classList.contains("dark")?WHITE:LIGHT}
document.querySelectorAll(".cr-panel,.cr-dp,footer").forEach(function(el){
var cs=getComputedStyle(el);
if(cs.position==="static")el.style.position="relative";
if(cs.overflow==="visible")el.style.overflow="hidden";
var c=document.createElement("canvas");c.setAttribute("aria-hidden","true");
c.style.cssText="position:absolute;left:0;top:0;width:100%;pointer-events:none;z-index:0;border-radius:inherit";
el.insertBefore(c,el.firstChild);
/* Keep panel content above the snow (courses children already
   z-index:1 in site CSS; footer .wrap needs it set). */
for(var i=0;i<el.children.length;i++){var ch=el.children[i];
if(ch!==c&&getComputedStyle(ch).position!=="absolute"){ch.style.position="relative";ch.style.zIndex="1"}}
var L=layer(c,panelColour(el));L.el=el;L.visible=false;panels.push(L);layers.push(L)});
/* Panel canvas is only a viewport-height band (never the full tall
   panel) and slides to the visible part of the panel on scroll. */
function sizePanels(){panels.forEach(function(L){var r=L.el.getBoundingClientRect();
if(r.width>0&&r.height>0){var bh=Math.min(r.height,innerHeight);
L.c.style.height=bh+"px";L.panelH=r.height;
size(L,r.width,bh,Math.max(20,Math.min(170,Math.round(r.width*bh/7500))));
placePanel(L,r)}})}
function placePanel(L,r){r=r||L.el.getBoundingClientRect();
var top=Math.max(0,Math.min((L.panelH||r.height)-L.H,-r.top));
L.c.style.transform="translateY("+top+"px)"}
addEventListener("scroll",function(){panels.forEach(function(L){if(L.visible)placePanel(L)})},{passive:true});
if(window.IntersectionObserver){var io=new IntersectionObserver(function(es){
es.forEach(function(e){panels.forEach(function(L){if(L.el===e.target)L.visible=e.isIntersecting})})});
panels.forEach(function(L){io.observe(L.el)})}else panels.forEach(function(L){L.visible=true});
if(window.ResizeObserver){var ro=new ResizeObserver(sizePanels);
panels.forEach(function(L){ro.observe(L.el)})}
/* Opaque full-screen overlays: fixed canvas inside the overlay
   (its own stacking context keeps it there), behind content. */
var overlays=[];
function raiseKids(el,c){for(var i=0;i<el.children.length;i++){var ch=el.children[i];
if(ch!==c&&getComputedStyle(ch).position==="static"){ch.style.position="relative";ch.style.zIndex="1"}}}
function sizeOverlay(L){size(L,innerWidth,innerHeight,innerWidth<640?60:Math.min(170,Math.round(innerWidth*innerHeight/7500)))}
function overlaySnow(el){if(!el||el.__nbSnow)return;el.__nbSnow=1;
var c=document.createElement("canvas");c.setAttribute("aria-hidden","true");
c.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0";
el.insertBefore(c,el.firstChild);raiseKids(el,c);
var L=layer(c,panelColour(el));L.el=el;L.canvas=c;L.visible=false;
overlays.push(L);layers.push(L)}
function overlayState(){overlays.forEach(function(L){var cs=getComputedStyle(L.el);
var open=cs.display!=="none"&&cs.visibility!=="hidden"&&!L.el.hidden;
if(open){raiseKids(L.el,L.canvas);if(!L.visible||!L.W)sizeOverlay(L)}
L.visible=open;var col=panelColour(L.el);
if(col!==L.fixed){L.fixed=col;L.flakes.forEach(function(f){f.target=col})}})}
document.querySelectorAll(".vf-ov,#aiv,#egp").forEach(overlaySnow);
if(window.MutationObserver)new MutationObserver(function(){
var eg=document.getElementById("egp");if(eg)overlaySnow(eg)}).observe(document.body,{childList:true});
/* Theme toggle flips panel colour; recheck a few times a second.
   Same tick tracks overlay open/closed so its snow only animates
   while the overlay is showing. */
setInterval(function(){panels.forEach(function(L){var col=panelColour(L.el);
if(col!==L.fixed){L.fixed=col;L.flakes.forEach(function(f){f.target=col})}});overlayState()},400);
var raf=null,last=0,tick=0;
function frame(t){raf=requestAnimationFrame(frame);
var dt=Math.min(0.05,(t-last)/1000||0.016);last=t;tick++;
layers.forEach(function(L){if(L.visible&&L.W>0)step(L,dt,tick)})}
function start(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function stop(){if(raf){cancelAnimationFrame(raf);raf=null}}
addEventListener("resize",function(){sizeMain();sizePanels();overlays.forEach(sizeOverlay)});
document.addEventListener("visibilitychange",function(){document.hidden?stop():start()});
sizeMain();sizePanels();start();})();
