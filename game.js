(function(){
"use strict";
var $=function(i){return document.getElementById(i)};
var cv=$("cv"),ctx=cv.getContext("2d"),ov=$("ov");
var TIERS=[
 {bg:"#8fd0ff",fg:"#0a2540",p:1,w:["oraliq","oraliq","oraliq","joriy","joriy","joriy","joriy","joriy"]},
 {bg:"#2f6fed",fg:"#ffffff",p:2,w:["joriy","joriy","joriy","joriy","yakuniy","yakuniy","yakuniy","yakuniy"]},
 {bg:"#15357a",fg:"#ffffff",p:3,w:["yakuniy","yakuniy","yakuniy","yakuniy","yakuniy","yakuniy","g`alaba","g`alaba"]}];
var RED={bg:"#d92d3a",fg:"#ffffff",w:["nb","nb","nb","nb","nb","nb","nb","tuzoq"]};
var W=0,H=0,dpr=1,C={},best=0,muted=false,ac=null;
var words,parts,pops,basket,score,lives,combo,streak,level,spawn,state="menu",last=0,shake=0,tx=null,kl=false,kr=false;
try{best=+localStorage.getItem("savat-best")||0;muted=localStorage.getItem("savat-mute")==="1"}catch(e){}
$("bs").textContent=best;$("mt").classList.toggle("off",muted);

function theme(){var s=getComputedStyle(document.documentElement);
 ["--paper","--grid","--margin","--ink","--edge"].forEach(function(k){C[k]=s.getPropertyValue(k).trim()})}
function resize(){dpr=window.devicePixelRatio||1;var r=cv.getBoundingClientRect();W=r.width;H=r.height;
 cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);theme();
 if(basket){basket.w=Math.min(120,W*.28);basket.y=H-60;basket.x=clamp(basket.x)}}
function clamp(x){var h=(basket?basket.w:100)/2;return Math.min(Math.max(x,h),W-h)}

function beep(f,d,t,v,f2){if(muted)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();
 var o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=t||"sine";o.frequency.setValueAtTime(f,n);
 if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(v||.07,n);
 g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(n+d)}catch(e){}}
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}

function hearts(){var s="";for(var i=0;i<3;i++)s+=i<lives?"♥":"<span class='x'>♥</span>";$("lv").innerHTML=s}
function hud(){$("sc").textContent=score;$("cb").textContent="x"+mult();hearts()}
function mult(){return Math.min(1+Math.floor(streak/5),4)}

function reset(){words=[];parts=[];pops=[];score=0;lives=3;streak=0;level=1;spawn=.4;shake=0;
 basket={x:W/2,w:Math.min(120,W*.28),y:H-60};tx=null;hud()}
function spawnWord(){
 var red=Math.random()<Math.min(.16+level*.025,.38),o;
 if(red){o={t:RED.w[Math.random()*RED.w.length|0],red:1,bg:RED.bg,fg:RED.fg,p:0}}
 else{var r=Math.random(),k=r<.45?0:r<.8?1:2,T=TIERS[k];o={t:T.w[Math.random()*T.w.length|0],red:0,bg:T.bg,fg:T.fg,p:T.p}}
 ctx.font="800 18px Manrope,system-ui,sans-serif";o.w=ctx.measureText(o.t).width+28;
 o.x=o.w/2+6+Math.random()*(W-o.w-12);o.y=-24;o.v=85+level*13+Math.random()*45;o.s=Math.random()*6;words.push(o)}
function burst(x,y,c,n){for(var i=0;i<n;i++){var a=Math.random()*6.28,s=60+Math.random()*180;
 parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,l:.6,c:c})}}
function pop(x,y,t,c){pops.push({x:x,y:y,t:t,c:c,l:.8})}

function catchWord(o,i){words.splice(i,1);
 if(o.red){burst(o.x,o.y,RED.bg,40);shake=.5;beep(150,.5,"sawtooth",.1,40);buzz(250);over();return true}
 streak++;var g=o.p*mult();score+=g;
 var nl=1+Math.floor(score/30);if(nl>level){level=nl;pop(W/2,H*.35,"Daraja "+level,"#2f6fed");beep(660,.25,"triangle",.07,990)}
 burst(o.x,o.y,o.bg,12);pop(o.x,o.y-24,"+"+g,o.bg==="#8fd0ff"?"#2f6fed":o.bg);
 beep(420+o.p*140,.12,"triangle");hud();return false}
function miss(o){streak=0;lives--;burst(o.x,H-6,o.bg,8);beep(200,.25,"square",.05,120);buzz(60);hud();if(lives<=0)over(true)}

function over(out){state="over";if(score>best){best=score;$("bs").textContent=best;try{localStorage.setItem("savat-best",best)}catch(e){}}
 setTimeout(function(){if(state!=="over")return;
  show("O’yin tugadi",out?"Jonlaringiz tugadi.":"Qizil so’zni tutdingiz.",true,"Ball: "+score+"  ·  Rekord: "+best,"Qayta o’ynash")},out?0:450)}
function show(t,d,onlyScore,hint,btn){$("t").textContent=t;$("d").textContent=d;$("key").style.display=onlyScore?"none":"";
 $("hint").textContent=hint;$("go").textContent=btn;ov.classList.remove("hide");$("go").focus()}
function start(){reset();state="play";ov.classList.add("hide");last=performance.now()}
function pause(on){if(state==="play"&&on!==false){state="pause";show("Pauza","",true,"Davom etish: P yoki tugma","Davom etish")}
 else if(state==="pause"){state="play";ov.classList.add("hide");last=performance.now()}}

function update(dt){
 if(kl)basket.x-=480*dt;if(kr)basket.x+=480*dt;
 if(tx!=null)basket.x+=(tx-basket.x)*Math.min(1,dt*20);basket.x=clamp(basket.x);
 spawn-=dt;if(spawn<=0){spawnWord();spawn=Math.max(.38,1-level*.07)}
 for(var i=words.length-1;i>=0;i--){var o=words[i];o.y+=o.v*dt;
  if(o.y+17>=basket.y&&o.y-17<=basket.y+16&&Math.abs(o.x-basket.x)<=basket.w/2+o.w/3){if(catchWord(o,i))return;continue}
  if(o.y>H+30){words.splice(i,1);if(!o.red){miss(o);if(state!=="play")return}}}
 parts=parts.filter(function(p){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;return p.l>0});
 pops=pops.filter(function(p){p.l-=dt;p.y-=40*dt;return p.l>0});
 if(shake>0)shake-=dt}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function draw(){
 ctx.save();ctx.clearRect(0,0,W,H);
 if(shake>0)ctx.translate((Math.random()-.5)*14*shake,(Math.random()-.5)*14*shake);
 ctx.fillStyle=C["--paper"];ctx.fillRect(0,0,W,H);ctx.strokeStyle=C["--grid"];ctx.lineWidth=1;ctx.beginPath();
 for(var y=28;y<H;y+=28){ctx.moveTo(0,y);ctx.lineTo(W,y)}for(var x=28;x<W;x+=28){ctx.moveTo(x,0);ctx.lineTo(x,H)}ctx.stroke();
 ctx.strokeStyle=C["--margin"];ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(34,0);ctx.lineTo(34,H);ctx.stroke();
 ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="800 18px Manrope,system-ui,sans-serif";
 (words||[]).forEach(function(o){var w=o.w,x=o.x-w/2,y=o.y-17;
  ctx.fillStyle=o.bg;rr(x,y,w,34,17);ctx.fill();ctx.strokeStyle=C["--edge"];ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle=o.fg;ctx.fillText(o.t,o.x,o.y+1);
  if(o.red){ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+12,o.y+1);ctx.lineTo(x+w-12,o.y+1);ctx.stroke()}});
 if(basket){var b=basket,bx=b.x-b.w/2,by=b.y;
  ctx.fillStyle="#a8641f";ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+b.w,by);ctx.lineTo(bx+b.w*.84,by+40);ctx.lineTo(bx+b.w*.16,by+40);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#e0a553";ctx.lineWidth=2;ctx.beginPath();
  for(var k=1;k<5;k++){ctx.moveTo(bx+b.w*k/5,by+2);ctx.lineTo(bx+b.w*(.16+.68*k/5),by+38)}
  for(var j=1;j<3;j++){var yy=by+j*13;ctx.moveTo(bx+b.w*.04*j,yy);ctx.lineTo(bx+b.w-b.w*.04*j,yy)}ctx.stroke();
  ctx.fillStyle="#c9812e";rr(bx-5,by-5,b.w+10,10,5);ctx.fill()}
 parts.forEach(function(p){ctx.globalAlpha=Math.max(p.l/.6,0);ctx.fillStyle=p.c;ctx.fillRect(p.x-3,p.y-3,6,6)});ctx.globalAlpha=1;
 ctx.font="800 20px 'Bricolage Grotesque',Manrope,sans-serif";
 pops.forEach(function(p){ctx.globalAlpha=Math.min(p.l/.4,1);ctx.fillStyle=p.c;ctx.fillText(p.t,p.x,p.y)});ctx.globalAlpha=1;
 ctx.restore()}
function loop(ts){var dt=Math.min((ts-last)/1000,.05);last=ts;
 if(state==="play")update(dt);else{parts&&parts.length&&update(0.0)}
 if(state==="over"||state==="play"||state==="pause"||state==="menu")draw();
 requestAnimationFrame(loop)}

$("go").onclick=function(){state==="pause"?pause():start()};
$("pz").onclick=function(){pause()};
$("mt").onclick=function(){muted=!muted;this.classList.toggle("off",muted);try{localStorage.setItem("savat-mute",muted?"1":"0")}catch(e){}};
addEventListener("keydown",function(e){var k=e.key;
 if(k==="ArrowLeft"||k==="a")kl=true;if(k==="ArrowRight"||k==="d")kr=true;tx=(kl||kr)?null:tx;
 if(k==="p"||k==="P"||k==="Escape")pause();
 if((k==="Enter"||k===" ")&&(state==="menu"||state==="over")&&document.activeElement!==$("go")){start()}});
addEventListener("keyup",function(e){var k=e.key;if(k==="ArrowLeft"||k==="a")kl=false;if(k==="ArrowRight"||k==="d")kr=false});
function pt(e){var r=cv.getBoundingClientRect();tx=e.clientX-r.left}
cv.addEventListener("pointerdown",pt);cv.addEventListener("pointermove",pt);
document.addEventListener("visibilitychange",function(){if(document.hidden)pause()});
addEventListener("blur",function(){pause()});
addEventListener("resize",resize);
matchMedia("(prefers-color-scheme: dark)").addEventListener&&matchMedia("(prefers-color-scheme: dark)").addEventListener("change",theme);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(theme);
resize();reset();$("d").textContent="Tushayotgan ko’k so’zlarni savatga tuting. Ko’kni o’tkazib yuborsangiz jon yo’qotasiz.";
requestAnimationFrame(function(t){last=t;loop(t)});
})();
