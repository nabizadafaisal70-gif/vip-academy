/* Nabizada winter snow — self-contained. Remove this file + its <script> tag to uninstall.
   Auto-off after 2027-03-01 (two winter months from 2026-12-31).
   iMe-like: sparse tiny dots + occasional small flakes, evenly from the very top,
   gentle random fall, fade out, restart elsewhere.
   Background only: canvas sits in the site's fixed .fx background layer
   (z-index:-1), behind all text/cards, visible in every section's background.
   Adaptive: soft dark grey-blue flakes on the light academy background
   (#F7F4EC / white), white flakes in dark mode / dark blue areas. */
(function(){
  "use strict";
  if (Date.now() > new Date("2027-03-01T00:00:00+04:30").getTime()) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var host=document.getElementById("fx")||document.body;
  var c=document.createElement("canvas"); c.setAttribute("aria-hidden","true");
  c.style.cssText=host.id==="fx"
    ? "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"
    : "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1";
  host.appendChild(c);
  var dark=document.documentElement.classList.contains("dark");
  if(window.MutationObserver)new MutationObserver(function(){
    dark=document.documentElement.classList.contains("dark");
  }).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  var x=c.getContext("2d"),W,H,flakes=[],raf=null,last=0;
  function rnd(a,b){return a+Math.random()*(b-a)}
  function make(any){var big=Math.random()<0.16;return{x:rnd(0,W||innerWidth),
    y:any?rnd(0,H||innerHeight):rnd(-14,-2),
    r:big?rnd(3,6):rnd(0.9,2.4),big:big,vy:rnd(9,28),sway:rnd(4,15),phase:rnd(0,6.283),
    spin:rnd(-0.22,0.22),rot:rnd(0,6.283),a:rnd(0.5,0.95),fade:rnd(0.6,1)}}
  function resize(){var d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
    c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
    var t=W<640?60:Math.min(115,Math.round(W*H/15000));
    while(flakes.length<t)flakes.push(make(true));flakes.length=t}
  function col(al,soft){
    return dark
      ? "rgba(255,255,255,"+(soft?al*0.45:al)+")"
      : "rgba(82,104,138,"+(soft?al*0.4:al*0.95)+")";
  }
  function arms(f,style,lw){x.strokeStyle=style;x.lineWidth=lw;x.lineCap="round";
    for(var i=0;i<6;i++){x.save();x.rotate(i*Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-f.r);
      x.moveTo(0,-f.r*0.62);x.lineTo(-f.r*0.34,-f.r*0.88);
      x.moveTo(0,-f.r*0.62);x.lineTo(f.r*0.34,-f.r*0.88);x.stroke();x.restore()}}
  function flake(f,al){x.save();x.translate(f.x,f.y);x.rotate(f.rot);
    arms(f,col(al,true),Math.max(1.6,f.r*0.5));
    arms(f,col(al,false),Math.max(0.9,f.r*0.26));x.restore()}
  function frame(t){raf=requestAnimationFrame(frame);
    var dt=Math.min(0.05,(t-last)/1000||0.016);last=t;x.clearRect(0,0,W,H);
    for(var i=0;i<flakes.length;i++){var f=flakes[i];
      f.y+=f.vy*dt;f.phase+=dt;f.x+=Math.sin(f.phase)*f.sway*dt;f.rot+=f.spin*dt;
      if(f.x<-16)f.x=W+14; if(f.x>W+16)f.x=-14;
      var p=f.y/(H+30),al=f.a*(f.y<10?Math.max(0.25,(f.y+14)/24):p>f.fade?Math.max(0,1-(p-f.fade)/(1-f.fade)):1);
      if(f.y>H+20||(al<=0&&p>f.fade)){flakes[i]=make(false);continue}
      if(f.big)flake(f,al);else{
        x.beginPath();x.arc(f.x,f.y,f.r*1.9,0,6.283);
        x.fillStyle=col(al,true);x.fill();
        x.beginPath();x.arc(f.x,f.y,f.r,0,6.283);
        x.fillStyle=col(al,false);x.fill()}}}
  function start(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
  function stop(){if(raf){cancelAnimationFrame(raf);raf=null}}
  addEventListener("resize",resize);
  document.addEventListener("visibilitychange",function(){document.hidden?stop():start()});
  resize();start();
})();
