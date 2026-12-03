import {RATIOS,formatTime} from './model.js';
import {sceneLayout} from './layout.js';
import {rollingDay,formatDay} from './days.js';
import {imagePlacement} from './image-layout.js';
export let WIDTH=1600,HEIGHT=900;
const layer=()=>Object.assign(document.createElement('canvas'),{width:WIDTH,height:HEIGHT});
const artwork=layer(),backdrop=layer(),cover=layer(),media=layer(),avatar=layer(),reply=layer();
let cacheKey='',cacheImages=null;
export function setSize(ratio){[WIDTH,HEIGHT]=RATIOS[ratio]||RATIOS['16:9'];for(const c of[artwork,backdrop,cover,media,avatar,reply]){c.width=WIDTH;c.height=HEIGHT}cacheKey=''}
const font=(size,weight=500)=>`${weight} ${size}px -apple-system, BlinkMacSystemFont, "DM Sans", "Noto Sans KR", sans-serif`;
const ink='#34323a';
const tint=(color,percent)=>color+Math.round(Math.max(0,Math.min(100,percent))*2.55).toString(16).padStart(2,'0');
const clamp=v=>Math.max(0,Math.min(1,v));
function rounded(c,r,radius,fill){c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,Math.min(radius,r.w/2,r.h/2));if(fill){c.fillStyle=fill;c.fill()}}
function text(c,value,x,y,size,max,color=ink,weight=500,align='left'){c.save();c.font=font(size,weight);while(size>1&&c.measureText(value).width>max)c.font=font(--size,weight);c.textAlign=align;c.fillStyle=color;c.fillText(value,x,y);c.restore()}
function drawImage(c,img,r,transform,filter='none'){
 if(!img?.complete||!img.naturalWidth)return;
 const p=imagePlacement(img.naturalWidth,img.naturalHeight,r,transform);
 c.save();c.filter=filter;c.drawImage(img,p.x,p.y,p.w,p.h);c.restore();
}
function prepare(s,images,l){
 const key=JSON.stringify([WIDTH,HEIGHT,s.transforms,s.blur]);
 if(cacheKey===key&&cacheImages&&Object.keys(images).every(k=>cacheImages[k]===images[k]))return;
 cacheKey=key;cacheImages={...images};
 for(const [target,slot,r,radius]of[[artwork,'main',l.hero,24*l.u],[cover,'cover',l.cover,24*l.u],[media,'media',l.media,17*l.u],[avatar,'avatar',l.avatar,24*l.u],[reply,'reply',l.reply,15*l.u]]){
  const c=target.getContext('2d');c.clearRect(0,0,WIDTH,HEIGHT);c.save();rounded(c,r,radius);c.clip();c.fillStyle=slot==='main'?'#c7c2ce':'#ffffff30';c.fillRect(r.x,r.y,r.w,r.h);drawImage(c,images[slot],r,{...s.transforms[slot],clip:['avatar','media','reply'].includes(slot)?'circle':undefined});c.restore();
 }
 const b=backdrop.getContext('2d');b.fillStyle='#7e7e80';b.fillRect(0,0,WIDTH,HEIGHT);
 const pad=160*l.u;drawImage(b,images.background||images.main,{x:-pad,y:-pad,w:WIDTH+pad*2,h:HEIGHT+pad*2},s.transforms.background,`grayscale(100%) blur(${Math.max(8,s.blur)*l.u}px)`);
 b.fillStyle='#14121828';b.fillRect(0,0,WIDTH,HEIGHT);
}
function icon(c,kind,x,y,u,color=ink){c.save();c.translate(x,y);c.scale(u,u);c.fillStyle=color;c.strokeStyle=color;c.lineWidth=2;c.lineJoin='round';c.lineCap='round';c.beginPath();
 if(kind==='play'){c.moveTo(-7,-11);c.lineTo(11,0);c.lineTo(-7,11);c.closePath();c.fill()}
 else if(kind==='pause'){c.roundRect(-8,-10,5,20,1);c.roundRect(3,-10,5,20,1);c.fill()}
 else if(kind==='previous'||kind==='next'){c.scale(kind==='previous'?-1:1,1);for(const x of[-12,0]){c.beginPath();c.moveTo(x,-8);c.lineTo(x+11,0);c.lineTo(x,8);c.closePath();c.fill()}}
 else if(kind==='sound'){c.moveTo(-11,-4);c.lineTo(-5,-4);c.lineTo(2,-10);c.lineTo(2,10);c.lineTo(-5,4);c.lineTo(-11,4);c.closePath();c.fill();c.beginPath();c.arc(0,0,9,-.7,.7);c.stroke()}
 else if(kind==='screen'){for(const [a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){c.moveTo(a*4,b*9);c.lineTo(a*9,b*9);c.lineTo(a*9,b*4)}c.stroke()}
 c.restore();
}
function dday(c,s,l,time){
 if(!s.ddayEnabled)return;const {days:r,u}=l,roll=rollingDay(s.startDate,s.today,s.rollDays,(time/s.duration-.42)/.50);
 rounded(c,r,22*u,'#ffffff94');text(c,'DAYS TOGETHER',r.x+18*u,r.y+23*u,11*u,r.w-36*u,'#807a8a',600);
 if(!roll){text(c,'기준일을 선택하세요',r.x+18*u,r.y+60*u,16*u,r.w-36*u);return}
 const base=Math.floor(roll.value),fraction=roll.value-base,line=48*u;c.save();c.beginPath();c.rect(r.x+16*u,r.y+30*u,r.w-32*u,45*u);c.clip();
 text(c,formatDay(base),r.x+18*u,r.y+65*u-fraction*line,38*u,r.w-36*u,ink,600);
 if(fraction>0)text(c,formatDay(base+1),r.x+18*u,r.y+65*u+(1-fraction)*line,38*u,r.w-36*u,ink,600);c.restore();
}
function wrap(c,value,size,max,maxLines){c.font=font(size);const out=[];for(const paragraph of value.split('\n')){let line='';for(const ch of Array.from(paragraph)){if(c.measureText(line+ch).width>max&&line){out.push(line);line=ch}else line+=ch}out.push(line)}if(out.length>maxLines){out.length=maxLines;out[maxLines-1]=out[maxLines-1].slice(0,-1)+'…'}return out}
function navigation(c,s,l){const {rail:r,u}=l,cx=r.x+r.w/2;
 function circle(y,fill=tint(s.railCircleColor,s.railOpacity)){c.save();c.shadowBlur=12*u;c.shadowColor='#201a3020';c.beginPath();c.arc(cx,y,24*u,0,Math.PI*2);c.fillStyle=fill;c.fill();c.restore()}
 circle(r.y+29*u);text(c,'PS',cx,r.y+35*u,16*u,r.w,s.railIconColor,800,'center');
 for(const [i,label]of['⌂','✦','♫','“'].entries()){const y=r.y+90*u+i*59*u;circle(y);text(c,label,cx,y+7*u,i===3?32*u:23*u,r.w,i===1?s.railAccentColor:s.railIconColor,600,'center')}
 circle(l.avatar.y+l.avatar.h/2);c.drawImage(avatar,0,0);circle(r.y+r.h-30*u);for(const [x,y]of[[0,0],[8,0],[0,8],[8,8]])rounded(c,{x:cx-6*u+x*u,y:r.y+r.h-36*u+y*u,w:3*u,h:3*u},u,s.railIconColor);
}
function appear(c,progress,delay,length,u,draw){const q=clamp((progress-delay)/length),ease=1-Math.pow(1-q,3);if(q===0)return;c.save();c.globalAlpha=ease;c.translate(0,(1-ease)*36*u);draw();c.restore()}
function musicPlayer(c,s,l){const {music:r,cover:a,musicBar:b,u}=l;rounded(c,r,26*u,tint(s.musicCardColor,s.musicOpacity));c.drawImage(cover,0,0);
 text(c,s.songTitle||'Untitled',r.x+r.w/2,a.y+a.h+27*u,16*u,r.w-36*u,s.musicTextColor,600,'center');text(c,s.songArtist||'',r.x+r.w/2,a.y+a.h+48*u,12*u,r.w-36*u,tint(s.musicTextColor,65),500,'center');
 const total=s.musicDuration||228,current=Math.max(0,Math.min(total,s.musicTime||0)),progress=current/total;
 rounded(c,{x:b.left,y:b.y,w:b.right-b.left,h:3*u},1.5*u,tint(s.musicTextColor,24));if(progress)rounded(c,{x:b.left,y:b.y,w:(b.right-b.left)*progress,h:3*u},1.5*u,s.musicAccentColor);
 text(c,formatTime(current),b.left,b.y+15*u,10*u,r.w/2,tint(s.musicTextColor,55));text(c,formatTime(total),b.right,b.y+15*u,10*u,r.w/2,tint(s.musicTextColor,55),500,'right');
 for(const button of l.musicButtons)icon(c,button.id==='musicToggle'?(s.musicPlaying?'pause':'play'):button.id==='musicBack'?'previous':'next',button.x,button.y,.85*u,s.musicAccentColor);
}
export function playerGeometry(){return sceneLayout(WIDTH,HEIGHT)}
export function renderScene(c,s,images,time=s.duration){
 const l=sceneLayout(WIDTH,HEIGHT),{u,frame:f,hero:h,caption:p}=l,progress=clamp(time/s.duration);prepare(s,images,l);
 c.clearRect(0,0,WIDTH,HEIGHT);c.drawImage(backdrop,0,0);
 // The illustration itself is the wide panel; no surrounding white frame.
 appear(c,progress,0,.22,u,()=>{
  c.save();c.shadowColor='#17131d42';c.shadowBlur=45*u;c.shadowOffsetY=15*u;c.drawImage(artwork,0,0);c.restore();
  const shade=c.createLinearGradient(0,h.y+h.h*.56,0,h.y+h.h);shade.addColorStop(0,'#0000');shade.addColorStop(1,'#11101880');c.save();rounded(c,h,24*u);c.clip();c.fillStyle=shade;c.fillRect(h.x,h.y,h.w,h.h);c.restore();
 });
 appear(c,progress,.10,.20,u,()=>navigation(c,s,l));
 appear(c,progress,.22,.20,u,()=>musicPlayer(c,s,l));
 appear(c,progress,.36,.18,u,()=>dday(c,s,l,time));
 appear(c,progress,.49,.20,u,()=>{
  rounded(c,l.quote,24*u,'#ffffff94');c.drawImage(media,0,0);c.drawImage(reply,0,0);
  const messageWidth=l.quote.w-72*u,messageRows=Math.max(1,Math.floor((l.quote.h/2-14*u)/(18*u)));
  const leftLines=wrap(c,s.quote||'',14*u,messageWidth,messageRows),rightLines=wrap(c,s.reply||'',14*u,messageWidth,messageRows);
  for(const [i,line]of leftLines.entries())text(c,line,l.quote.x+52*u,l.media.y+l.media.h/2+5*u+(i-(leftLines.length-1)/2)*18*u,14*u,messageWidth,ink,500);
  for(const [i,line]of rightLines.entries())text(c,line,l.quote.x+l.quote.w-52*u,l.reply.y+l.reply.h/2+5*u+(i-(rightLines.length-1)/2)*18*u,14*u,messageWidth,ink,500,'right');
 });
 appear(c,progress,.28,.22,u,()=>{
  text(c,s.eyebrow||'',p.x,p.y-66*u,13*u,p.w,'#ffffffcf',600);
  text(c,s.pair||'',p.x,p.y-14*u,46*u,p.w,'#fff',700);
 });
 if(s.credit.trim())text(c,'© '+s.credit.trim(),WIDTH-30*u,HEIGHT-18*u,13*u,WIDTH-60*u,'#fff',500,'right');
}
