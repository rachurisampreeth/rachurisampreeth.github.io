(()=>{
'use strict';
const scene=document.getElementById('hero-art'),canvas=document.getElementById('orbital'),pause=document.getElementById('orbit-pause');
const ctx=canvas.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let paused=motion.matches,visible=true,raf=0,w=0,h=0,angle=.2,tilt=.16,targetX=0,targetY=0,offsetX=0,offsetY=0,last=0;
const tau=Math.PI*2;
const points=Array.from({length:860},(_,i)=>{const y=1-(i+.5)*2/860,r=Math.sqrt(1-y*y),a=i*Math.PI*(3-Math.sqrt(5));return [r*Math.cos(a),y,r*Math.sin(a),i%23===0]});
const stars=Array.from({length:95},(_,i)=>{const rnd=n=>((Math.sin(n*127.1+311.7)*43758.5453)%1+1)%1;return [rnd(i+2),rnd(i+901),rnd(i+424)]});
function setPause(v){paused=v;pause.textContent=paused?'Resume motion':'Pause motion';pause.setAttribute('aria-pressed',String(paused));if(paused){cancelAnimationFrame(raf);raf=0;draw()}else start()}
function size(){if(!ctx)return;const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);draw()}
function project(x,y,z){const a=angle+offsetX,b=tilt+offsetY,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);const xx=x*ca+z*sa,zz=z*ca-x*sa,yy=y*cb-zz*sb,depth=y*sb+zz*cb,scale=3.9/(3.9-depth);const radius=Math.min(w,h)*.30;return [w/2+xx*radius*scale,h*.49+yy*radius*scale,depth,scale]}
function curve(coords,stroke,width=1){ctx.beginPath();coords.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
function ring(radius,inc,axis,phase,color){const coords=[];for(let i=0;i<=120;i++){const a=i/120*tau,x=Math.cos(a)*radius,z=Math.sin(a)*radius;let y=z*Math.sin(inc),zz=z*Math.cos(inc),xx=x;const c=Math.cos(axis),s=Math.sin(axis);coords.push(project(xx*c-y*s,xx*s+y*c,zz))}curve(coords,color,.9);const k=phase%1*120,pt=coords[Math.floor(k)];ctx.beginPath();ctx.arc(pt[0],pt[1],2.3,0,tau);ctx.fillStyle='#b9f8ff';ctx.shadowBlur=10;ctx.shadowColor='#72d8ed';ctx.fill();ctx.shadowBlur=0}
function draw(){if(!ctx||!w||!h)return;ctx.clearRect(0,0,w,h);
stars.forEach(([x,y,a])=>{ctx.fillStyle='rgba(161,209,240,'+(.10+a*.38)+')';ctx.fillRect(x*w,y*h,a>.93?1.6:.8,a>.93?1.6:.8)});
const cx=w/2,cy=h*.49,r=Math.min(w,h)*.30;let glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.9);glow.addColorStop(0,'rgba(58,160,198,.12)');glow.addColorStop(.55,'rgba(52,132,176,.07)');glow.addColorStop(1,'rgba(20,70,100,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
ctx.setLineDash([2,7]);ctx.strokeStyle='#759eb340';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,r*1.46,0,tau);ctx.stroke();ctx.setLineDash([]);
curve([[cx-r*1.6,cy],[cx+r*1.6,cy]],'#759eb31d');curve([[cx,cy-r*1.6],[cx,cy+r*1.6]],'#759eb31d');
for(let k=1;k<9;k++){const lat=-Math.PI/2+k*Math.PI/9,coords=[];for(let i=0;i<=72;i++){let a=i/72*tau;coords.push(project(Math.cos(lat)*Math.cos(a),Math.sin(lat),Math.cos(lat)*Math.sin(a)))}curve(coords,'rgba(90,183,215,.16)',.7)}
for(let k=0;k<12;k++){const a=k/12*tau,coords=[];for(let i=0;i<=48;i++){let l=-Math.PI/2+i/48*Math.PI;coords.push(project(Math.cos(l)*Math.cos(a),Math.sin(l),Math.cos(l)*Math.sin(a)))}curve(coords,'rgba(90,183,215,.15)',.7)}
const projected=points.map(p=>[...project(p[0],p[1],p[2]),p[3]]).sort((a,b)=>a[2]-b[2]);for(const [x,y,z,s,bright] of projected){const alpha=.16+(z+1)*.37;ctx.beginPath();ctx.arc(x,y,(bright?2.0:.85)*s,0,tau);ctx.fillStyle=bright?'rgba(193,250,255,'+Math.min(1,alpha+.18)+')':'rgba(100,212,239,'+alpha+')';ctx.fill()}
ring(1.36,.57,.36,((angle*.32)%1+1)%1,'#79d9ed70');ring(1.48,1.02,-.62,((angle*.23+.42)%1+1)%1,'#8aa7ed55');ring(1.15,.14,1.2,((angle*.49+.74)%1+1)%1,'#8de2c35e');
const a=project(1.16,0,0),b=project(-.65,.93,.2);for(const [pt,text] of [[a,'NODE / 01'],[b,'NODE / 02']]){const dir=pt[0]>cx?1:-1;const end=Math.max(20,Math.min(w-20,pt[0]+dir*45));curve([pt,[end,pt[1]-17]],'#8de2ed80');ctx.fillStyle='#a5d6e6';ctx.font='9px monospace';ctx.textAlign=dir>0?'right':'left';ctx.fillText(text,end,pt[1]-21)}}
function frame(t){raf=0;if(paused||!visible||document.hidden)return;let delta=last?Math.min(t-last,40):16;last=t;angle+=delta*.00022;offsetX+=(targetX-offsetX)*.055;offsetY+=(targetY-offsetY)*.055;draw();raf=requestAnimationFrame(frame)}
function start(){if(!raf&&!paused&&visible&&!document.hidden){last=0;raf=requestAnimationFrame(frame)}}
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();targetX=(e.clientX-r.left-r.width/2)/r.width*1.7;targetY=(e.clientY-r.top-r.height/2)/r.height*.8;if(paused){offsetX=targetX;offsetY=targetY;draw()}});
canvas.addEventListener('pointerleave',()=>{targetX=0;targetY=0;if(paused){offsetX=0;offsetY=0;draw()}});
pause.addEventListener('click',()=>setPause(!paused));
if('ResizeObserver'in window)new ResizeObserver(size).observe(scene);else window.addEventListener('resize',size);if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else{cancelAnimationFrame(raf);raf=0}}).observe(scene);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else start()});motion.addEventListener?.('change',e=>setPause(e.matches));
if(ctx){size();setPause(paused)}else{pause.disabled=true;canvas.setAttribute('hidden','');const fallback=document.createElement('p');fallback.textContent='Orbit visualization is unavailable in this browser.';fallback.style.cssText='position:absolute;top:40%;left:10%;right:10%;text-align:center;color:#c8d9ef';scene.append(fallback);}
const cards=[...document.querySelectorAll('#projects .project')],groups=['systems','systems','systems','applications','security','applications'],filters=[...document.querySelectorAll('[data-filter]')];filters.forEach(btn=>btn.addEventListener('click',()=>{filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));let count=0;cards.forEach((card,i)=>{const show=btn.dataset.filter==='all'||groups[i]===btn.dataset.filter;card.hidden=!show;if(show)count++});document.getElementById('filter-count').textContent=String(count).padStart(2,'0')+' PROJECT'+(count===1?'':'S')}));
})();