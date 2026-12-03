import {RATIOS,playback,formatTime} from './model.js';
import {splitLines,revealText} from './typography.js';
export let WIDTH=1600, HEIGHT=900;
export function setSize(ratio){[WIDTH,HEIGHT]=RATIOS[ratio]||RATIOS['16:9'];for(const c of[original,mono,boxArt,mask]){c.width=WIDTH;c.height=HEIGHT}cacheKey='';cacheImage=null}
const font=(size,weight=700)=>`${weight} ${size}px "DM Sans", "Noto Sans KR", sans-serif`;
const makeCanvas=()=>{const c=document.createElement('canvas');c.width=WIDTH;c.height=HEIGHT;return c};
const original=makeCanvas(),mono=makeCanvas(),boxArt=makeCanvas(),mask=makeCanvas();
let cacheKey='',cacheImage=null;
function background(s,image){const key=[s.zoom,s.panX,s.panY,s.gray,s.blur,s.boxBlur].join();if(cacheKey===key&&cacheImage===image)return;cacheKey=key;cacheImage=image;
 for(const [target,gray,blur]of[[original,0,0],[mono,s.gray,s.blur],[boxArt,0,s.boxBlur]]){const c=target.getContext('2d');c.clearRect(0,0,WIDTH,HEIGHT);c.fillStyle='#343434';c.fillRect(0,0,WIDTH,HEIGHT);if(!image)continue;
 const scale=Math.max(WIDTH/image.width,HEIGHT/image.height)*s.zoom,w=image.width*scale,h=image.height*scale;
 c.save();c.filter=`grayscale(${gray}%) blur(${blur}px)`;c.drawImage(image,(WIDTH-w)/2+s.panX,(HEIGHT-h)/2+s.panY,w,h);c.restore();}}
const clamp=v=>Math.max(0,Math.min(1,v));
function motion(time,delay,dx,dy){const q=clamp((time-delay)/.8),p=1-Math.pow(1-q,3);return{alpha:clamp(q*3),dx:dx*(1-p),dy:dy*(1-p)}}
function fitted(c,value,size,width,weight=900){c.font=font(size,weight);while(size>12&&c.measureText(value).width>width)c.font=font(--size,weight);return c.font}
function fitLines(c,lines,size,maxWidth,weight=900){c.font=font(size,weight);while(size>1&&lines.some(line=>c.measureText(line).width>maxWidth)){size-=.5;c.font=font(size,weight)}return Math.max(1,size)}
function textStyle(s,target){return{mode:s[target+'Mode'],fill:s[target+'Fill'],outline:s[target+'Outline'],width:s[target+'OutlineWidth']}}
function paintLines(c,lines,x,baseline,size,lineHeight,style,weight=900,alpha=1){if(!alpha)return;const u=WIDTH/1600;c.save();c.globalAlpha=alpha;c.font=font(size,weight);c.lineJoin='round';c.strokeStyle=style.outline;c.lineWidth=style.width*u;
 if(style.width>0)lines.forEach((line,i)=>c.strokeText(line,x,baseline+i*lineHeight));
 if(style.mode==='mask'){const m=mask.getContext('2d');m.clearRect(0,0,WIDTH,HEIGHT);m.globalCompositeOperation='source-over';m.font=c.font;m.fillStyle='#fff';lines.forEach((line,i)=>m.fillText(line,x,baseline+i*lineHeight));m.globalCompositeOperation='source-in';m.drawImage(original,0,0);m.globalCompositeOperation='source-over';c.drawImage(mask,0,0)}else{c.fillStyle=style.fill;lines.forEach((line,i)=>c.fillText(line,x,baseline+i*lineHeight))}c.restore()}
function captions(c,s,phase){const u=WIDTH/1600,pairLines=splitLines(s.pair),subtitleLines=s.subtitleEnabled&&s.title.trim()?splitLines(s.title):[],gap=subtitleLines.length?16*u:0;let x=64*u,maxWidth=WIDTH-128*u;if(s.layout==='focus'){x=WIDTH*.38;maxWidth=WIDTH-x-64*u}else if(s.layout==='track'){x=WIDTH*.1;maxWidth=WIDTH*.8}
 let pairSize=fitLines(c,pairLines,s.typeSize*u,maxWidth),subtitleSize=fitLines(c,subtitleLines,42*u,maxWidth,700),height=pairLines.length*pairSize*1.08+subtitleLines.length*subtitleSize*1.3+gap;const space=Math.max(40,HEIGHT-293*u),factor=Math.min(1,space/Math.max(1,height));pairSize*=factor;subtitleSize*=factor;height*=factor;
 let top=HEIGHT-118*u-height;if(s.layout==='focus')top=Math.min(HEIGHT-118*u-height,HEIGHT*.22);else if(s.layout==='track')top=Math.max(175*u,(HEIGHT-height)/2);
 const pairBaseline=top+pairSize*.82,subtitleBaseline=top+pairLines.length*pairSize*1.08+gap*factor+subtitleSize*.82;
 // Layout uses the complete text so the already visible letters never jump.
 const visible=revealText(s.pair,(phase-1.5)/1.7);paintLines(c,splitLines(visible),x,pairBaseline,pairSize,pairSize*1.08,textStyle(s,'pair'));
 if(subtitleLines.length){const p=motion(phase,3.1,0,90*u);paintLines(c,subtitleLines,x,subtitleBaseline+p.dy,subtitleSize,subtitleSize*1.3,textStyle(s,'subtitle'),700,p.alpha)}
 if(s.namesEnabled){const names=[s.nameA,s.nameB].filter(Boolean).join('  ×  '),nameLines=splitLines(names),nameSize=fitLines(c,nameLines,33*u,WIDTH-130*u,700),p=motion(phase,3.4,0,-90*u);paintLines(c,nameLines,65*u,92*u+p.dy,nameSize,nameSize*1.25,textStyle(s,'name'),700,p.alpha)}
}
function label(c,value,x,y,size=20,color='#fff',max=1400,align='left'){c.save();c.textAlign=align;c.font=fitted(c,value,size,max,500);c.fillStyle=color;c.shadowColor='#0008';c.shadowBlur=4;c.fillText(value,x,y);c.restore()}
function colorBox(c,s,box,time,delay,fromX,fromY,selected){const p=motion(time,delay,fromX,fromY);if(!p.alpha)return;const x=box.x+p.dx,y=box.y+p.dy;c.save();c.globalAlpha=p.alpha;c.beginPath();c.rect(x,y,box.w,box.h);c.clip();c.drawImage(boxArt,0,0);c.restore();c.save();c.globalAlpha=p.alpha;c.strokeStyle='#fffffff0';c.lineWidth=2;c.strokeRect(x,y,box.w,box.h);const handle=selected?11:8;for(const [a,b]of[[x,y],[x+box.w,y],[x,y+box.h],[x+box.w,y+box.h]]){c.fillStyle='#fff';c.fillRect(a-handle/2,b-handle/2,handle,handle)}c.restore()}
export function sampleColor(x,y){const p=original.getContext('2d').getImageData(Math.max(0,Math.min(WIDTH-1,Math.floor(x))),Math.max(0,Math.min(HEIGHT-1,Math.floor(y))),1,1).data;return '#'+Array.from(p.slice(0,3),v=>v.toString(16).padStart(2,'0')).join('')}
export function playerGeometry(){const u=WIDTH/1600;return{u,left:65*u,right:WIDTH-65*u,barY:HEIGHT-86*u,controlsY:HEIGHT-43*u}}
export function playerIcon(c,kind,x,y,u=1){c.save();c.translate(x,y);c.scale(u,u);c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=2.4;c.lineCap='round';c.lineJoin='round';c.beginPath();
 if(kind==='play'){c.moveTo(-8,-13);c.lineTo(12,0);c.lineTo(-8,13);c.closePath();c.fill()}
 else if(kind==='pause'){c.fillRect(-9,-12,6,24);c.fillRect(4,-12,6,24)}
 else if(kind==='previous'||kind==='next'){const d=kind==='previous'?-1:1;c.scale(d,1);c.moveTo(-11,-12);c.lineTo(6,0);c.lineTo(-11,12);c.closePath();c.fill();c.fillRect(9,-12,3,24)}
 else if(kind==='back'||kind==='forward'){const d=kind==='back'?-1:1;c.scale(d,1);c.arc(0,0,13,-2.4,2.5);c.stroke();c.beginPath();c.moveTo(-14,-6);c.lineTo(-9,-12);c.lineTo(-5,-5);c.stroke();c.scale(d,1);c.font=font(11);c.textAlign='center';c.fillText('10',0,4)}
 else if(kind==='fullscreen'){for(const [a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){c.moveTo(a*5,b*13);c.lineTo(a*13,b*13);c.lineTo(a*13,b*5)}c.stroke()}
 c.restore()}
export function renderScene(c,s,image,time=s.duration,{editing=false,selectedBox=0,playing=false}={}){background(s,image);c.clearRect(0,0,WIDTH,HEIGHT);c.drawImage(mono,0,0);const u=WIDTH/1600,phase=time/s.duration*6;
 s.boxes.forEach((b,i)=>{if(b.enabled)colorBox(c,s,b,phase,.15+(i/Math.max(1,s.boxes.length))*.85,-650*u,0,editing&&selectedBox===i)});
 captions(c,s,phase);
 if(s.date)label(c,s.date.replaceAll('-','. '),WIDTH-32*u,48*u,23*u,'#fff',350*u,'right');
 const p=playback(s,time),g=playerGeometry();c.save();c.lineWidth=3*u;c.strokeStyle='#ffffff80';c.beginPath();c.moveTo(g.left,g.barY);c.lineTo(g.right,g.barY);c.stroke();if(p.progress>0){c.strokeStyle=s.barColor;c.beginPath();c.moveTo(g.left,g.barY);c.lineTo(g.left+(g.right-g.left)*p.progress,g.barY);c.stroke()}c.fillStyle=s.barColor;c.beginPath();c.arc(g.left+(g.right-g.left)*p.progress,g.barY,5*u,0,Math.PI*2);c.fill();c.restore();
 for(const [kind,x]of[['previous',80],['back',150],[playing?'pause':'play',220],['forward',290],['next',360],['fullscreen',1515]])playerIcon(c,kind,x*u,g.controlsY,u);
 const timer=s.timeDisplay==='remaining'?'-'+formatTime(p.remaining):formatTime(p.elapsed);label(c,timer+' / '+formatTime(p.total),415*u,g.controlsY+7*u,22*u,'#fff',550*u);
 if(s.credit.trim())label(c,'© '+s.credit.trim(),WIDTH-140*u,g.controlsY+7*u,18*u,'#fff',480*u,'right');
}
