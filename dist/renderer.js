import {RATIOS,playback,formatTime} from './model.js';
import {splitLines,revealText} from './typography.js';
import {sceneLayout,playerLayout} from './layout.js';
export let WIDTH=1600,HEIGHT=900;
const makeCanvas=()=>Object.assign(document.createElement('canvas'),{width:WIDTH,height:HEIGHT});
const original=makeCanvas(),mono=makeCanvas(),backdrop=makeCanvas(),mask=makeCanvas();
let cacheKey='',cacheImage=null;
export function setSize(ratio){[WIDTH,HEIGHT]=RATIOS[ratio]||RATIOS['16:9'];for(const c of[original,mono,backdrop,mask]){c.width=WIDTH;c.height=HEIGHT}cacheKey='';cacheImage=null}
const font=(size,weight=500)=>`${weight} ${size}px "DM Sans", "Noto Sans KR", sans-serif`;
const ink='#565752',paper='#eeedeb';
const clamp=v=>Math.max(0,Math.min(1,v));
function round(c,r,radius,fill){c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,Math.max(0,Math.min(radius,r.w/2,r.h/2)));if(fill){c.fillStyle=fill;c.fill()}}
function artwork(c,image,r,s,gray=0){if(!image)return;const scale=Math.max(r.w/image.width,r.h/image.height)*s.zoom,w=image.width*scale,h=image.height*scale;c.save();c.filter=`grayscale(${gray}%) blur(${s.blur}px)`;c.drawImage(image,r.x+(r.w-w)/2+s.panX,r.y+(r.h-h)/2+s.panY,w,h);c.restore()}
function background(s,image,l){const key=[WIDTH,HEIGHT,s.zoom,s.panX,s.panY,s.gray,s.blur].join();if(cacheKey===key&&cacheImage===image)return;cacheKey=key;cacheImage=image;
 for(const [target,gray]of[[original,0],[mono,s.gray]]){const c=target.getContext('2d');c.clearRect(0,0,WIDTH,HEIGHT);c.save();round(c,l.hero,65*l.u);c.clip();c.fillStyle='#c4b2a4';c.fillRect(0,0,WIDTH,HEIGHT);artwork(c,image,l.hero,s,gray);c.restore()}
 const b=backdrop.getContext('2d');b.fillStyle='#bfa990';b.fillRect(0,0,WIDTH,HEIGHT);artwork(b,image,{x:-140*l.u,y:-140*l.u,w:WIDTH+280*l.u,h:HEIGHT+280*l.u},{zoom:1,panX:0,panY:0,blur:65*l.u});b.fillStyle='#e5cbb858';b.fillRect(0,0,WIDTH,HEIGHT);
}
function text(c,value,x,y,size,max=WIDTH,color=ink,weight=500,align='left'){c.save();c.font=font(size,weight);while(size>1&&c.measureText(value).width>max)c.font=font(--size,weight);c.textAlign=align;c.fillStyle=color;c.fillText(value,x,y);c.restore()}
function styled(c,s,target,lines,x,y,size,max,weight=700){let fs=size;c.font=font(fs,weight);while(fs>1&&lines.some(line=>c.measureText(line).width>max)){fs-=.5;c.font=font(fs,weight)}const u=sceneLayout(WIDTH,HEIGHT).u;c.save();c.lineJoin='round';c.lineWidth=s[target+'OutlineWidth']*u;c.strokeStyle=s[target+'Outline'];if(s[target+'OutlineWidth']>0)lines.forEach((line,i)=>c.strokeText(line,x,y+i*fs*1.12));
 if(s[target+'Mode']==='mask'){const m=mask.getContext('2d');m.clearRect(0,0,WIDTH,HEIGHT);m.font=c.font;m.fillStyle='#fff';lines.forEach((line,i)=>m.fillText(line,x,y+i*fs*1.12));m.globalCompositeOperation='source-in';m.drawImage(original,0,0);m.globalCompositeOperation='source-over';c.drawImage(mask,0,0)}else{c.fillStyle=s[target+'Fill'];lines.forEach((line,i)=>c.fillText(line,x,y+i*fs*1.12))}c.restore();return fs*lines.length*1.12}
function icon(c,kind,x,y,size,color=ink){c.save();c.translate(x,y);c.scale(size/24,size/24);c.lineWidth=1.8;c.strokeStyle=color;c.fillStyle=color;c.lineCap='round';c.lineJoin='round';c.beginPath();
 if(kind==='heart'){c.moveTo(0,8);c.bezierCurveTo(-22,-6,-8,-17,0,-8);c.bezierCurveTo(8,-17,22,-6,0,8);c.fill()}
 else if(kind==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?5:12;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill()}
 else if(kind==='home'){c.moveTo(-10,-1);c.lineTo(0,-10);c.lineTo(10,-1);c.moveTo(-7,-3);c.lineTo(-7,10);c.lineTo(-2,10);c.lineTo(-2,3);c.lineTo(3,3);c.lineTo(3,10);c.lineTo(8,10);c.lineTo(8,-3);c.stroke()}
 else if(kind==='grid'){for(const x of[-7,0,7])for(const y of[-7,0,7])c.fillRect(x-1.5,y-1.5,3,3)}
 else if(kind==='camera'){c.roundRect(-11,-7,22,16,3);c.moveTo(-5,-7);c.lineTo(-3,-11);c.lineTo(4,-11);c.lineTo(6,-7);c.stroke();c.beginPath();c.arc(0,1,5,0,Math.PI*2);c.stroke()}
 else if(kind==='sound'){for(const [x,h]of[[-8,4],[-3,10],[3,7],[8,13]]){c.moveTo(x,h);c.lineTo(x,-h)}c.stroke()}
 else if(kind==='fullscreen'){for(const [a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){c.moveTo(a*4,b*9);c.lineTo(a*9,b*9);c.lineTo(a*9,b*4)}c.stroke()}
 else if(kind==='pause'){c.fillRect(-7,-9,5,18);c.fillRect(3,-9,5,18)}
 else if(kind==='play'){c.moveTo(-5,-9);c.lineTo(9,0);c.lineTo(-5,9);c.closePath();c.fill()}
 else if(kind==='previous'||kind==='next'){c.scale(kind==='previous'?-1:1,1);for(const x of[-9,1]){c.beginPath();c.moveTo(x,-9);c.lineTo(x+10,0);c.lineTo(x,9);c.closePath();c.fill()}}
 else{c.arc(0,0,9,0,Math.PI*2);c.stroke();c.moveTo(-9,0);c.lineTo(9,0);c.moveTo(0,-9);c.bezierCurveTo(-7,-3,-7,3,0,9);c.bezierCurveTo(7,3,7,-3,0,-9);c.stroke()}c.restore()}
function crop(c,r,l,radius=40*l.u){c.save();round(c,r,radius);c.clip();const src=l.hero,scale=Math.max(r.w/src.w,r.h/src.h),sw=r.w/scale,sh=r.h/scale;c.drawImage(original,src.x+(src.w-sw)/2,src.y+(src.h-sh)/2,sw,sh,r.x,r.y,r.w,r.h);c.restore()}
function pill(c,value,x,y,w,u,fill='#e5e2df'){round(c,{x,y,w,h:30*u},15*u,fill);text(c,value,x+w/2,y+20*u,13*u,w-16*u,ink,500,'center')}
export function playerGeometry(){return playerLayout(WIDTH,HEIGHT)}
export function sampleColor(x,y){const data=original.getContext('2d').getImageData(Math.max(0,Math.min(WIDTH-1,Math.floor(x))),Math.max(0,Math.min(HEIGHT-1,Math.floor(y))),1,1).data;return data[3]?'#'+Array.from(data.slice(0,3),v=>v.toString(16).padStart(2,'0')).join(''):null}
export function renderScene(c,s,image,time=s.duration,{playing=false}={}){
 const l=sceneLayout(WIDTH,HEIGHT),{u,frame:f,rail:r,hero:h,side:d,player:p,notch:n}=l,phase=time/s.duration*6;
 background(s,image,l);c.clearRect(0,0,WIDTH,HEIGHT);c.drawImage(backdrop,0,0);
 c.save();c.shadowColor='#34271f30';c.shadowBlur=55*u;c.shadowOffsetY=20*u;round(c,f,74*u,paper);c.restore();c.save();round(c,f,74*u);c.strokeStyle='#ffffffb0';c.lineWidth=3*u;c.stroke();c.restore();
 round(c,r,46*u,'#e5e1dd');text(c,'PS',r.x+r.w/2,r.y+60*u,30*u,r.w,ink,900,'center');
 for(const [i,k]of['home','star','camera','sound'].entries())icon(c,k,r.x+r.w/2,r.y+(122+i*58)*u,22*u,k==='star'?s.barColor:ink);
 crop(c,{x:r.x+16*u,y:r.y+366*u,w:60*u,h:60*u},l,30*u);icon(c,'grid',r.x+r.w/2,r.y+r.h-100*u,21*u);icon(c,'globe',r.x+r.w/2,r.y+r.h-44*u,21*u);
 c.save();c.globalAlpha=clamp(phase/.75);c.drawImage(mono,0,0);c.restore();
 round(c,{x:h.x-8*u,y:h.y+85*u,w:6*u,h:46*u},3*u,s.barColor);
 // Sculpted lower corner for the date and names, following the reference.
 c.save();c.translate(0,(1-clamp((phase-.4)/.8))*22*u);round(c,n,52*u,paper);c.fillRect(n.x,n.y+n.h/2,n.w,n.h/2);c.fillRect(n.x,n.y,n.w/2,n.h);c.restore();
 const date=s.date?s.date.split('-'):[],day=date[2]||'—';text(c,'OUR ANNIVERSARY',n.x+24*u,n.y+38*u,13*u,n.w-40*u);
 text(c,day,n.x+24*u,n.y+100*u,64*u,100*u,ink,700);if(date.length)text(c,`${date[0]} . ${date[1]}`,n.x+114*u,n.y+91*u,15*u,n.w-135*u);
 styled(c,s,'name',[s.nameA,s.nameB].filter(Boolean),n.x+24*u,n.y+133*u,18*u,n.w-42*u,600);
 round(c,{x:h.x+h.w/2-96*u,y:h.y,w:192*u,h:48*u},24*u,paper);icon(c,'heart',h.x+h.w/2-63*u,h.y+23*u,17*u,s.barColor);text(c,'A SIGNAL FOR TWO',h.x+h.w/2+12*u,h.y+28*u,12*u,134*u,ink,600,'center');
 round(c,{x:h.x+h.w-50*u,y:h.y+10*u,w:40*u,h:40*u},20*u,'#eeedebe8');icon(c,'fullscreen',h.x+h.w-30*u,h.y+30*u,18*u);
 const cardW=Math.min(380*u,h.w*.6),cardH=Math.min(240*u,h.h*.45),card={x:h.x+h.w-cardW-18*u,y:h.y+h.h-cardH-18*u,w:cardW,h:cardH};
 if(s.layout==='focus')card.y=h.y+70*u;else if(s.layout==='track'){card.x=h.x+(h.w-cardW)/2;card.y=h.y+(h.h-cardH)/2}
 c.save();c.globalAlpha=clamp((phase-.7)/.6);c.translate((1-clamp((phase-.7)/.8))*35*u,0);round(c,card,46*u,'#eee9e3df');
 text(c,'THE TWO OF US',card.x+26*u,card.y+34*u,12*u,card.w-50*u,ink,600);
 const lines=splitLines(s.pair),size=Math.min(s.typeSize*.48*u,(card.h-(s.subtitleEnabled?115:85)*u)/(Math.max(1,lines.length)*1.12));
 // Fit the complete title so revealing its letters does not change its size.
 c.font=font(size,900);let titleSize=size;while(titleSize>1&&lines.some(line=>c.measureText(line).width>card.w-52*u))c.font=font(--titleSize,900);
 styled(c,s,'pair',splitLines(revealText(s.pair,(phase-1.1)/1.5)),card.x+26*u,card.y+62*u+titleSize*.6,titleSize,card.w-52*u,900);
 if(s.subtitleEnabled&&s.title.trim())styled(c,s,'subtitle',splitLines(s.title),card.x+26*u,card.y+card.h-25*u,Math.min(17*u,36*u/splitLines(s.title).length),card.w-52*u,500);
 icon(c,'star',card.x+card.w-33*u,card.y+30*u,18*u,s.barColor);c.restore();
 if(!l.compact){text(c,'PAIR ARCHIVE',d.x,d.y+24*u,19*u,d.w,ink,700);text(c,'A little world, just for us.',d.x,d.y+51*u,14*u,d.w);pill(c,'Together',d.x,d.y+72*u,90*u,u);pill(c,'On repeat',d.x+99*u,d.y+72*u,96*u,u)}
 round(c,p,32*u,'#e4e0dc');round(c,{x:p.x+9*u,y:p.y+9*u,w:p.w-18*u,h:p.h-18*u},26*u,'#f4f2ef');
 crop(c,{x:p.x+24*u,y:p.y+24*u,w:p.w-48*u,h:p.h-145*u},l,18*u);
 const g=playerGeometry(),pb=playback(s,time);c.lineWidth=2*u;c.strokeStyle='#b9b7b1';c.beginPath();c.moveTo(g.left,g.barY);c.lineTo(g.right,g.barY);c.stroke();c.strokeStyle=s.barColor;c.beginPath();c.moveTo(g.left,g.barY);c.lineTo(g.left+(g.right-g.left)*pb.progress,g.barY);c.stroke();c.fillStyle=s.barColor;c.beginPath();c.arc(g.left+(g.right-g.left)*pb.progress,g.barY,4*u,0,Math.PI*2);c.fill();
 const timer=s.timeDisplay==='remaining'?'-'+formatTime(pb.remaining):formatTime(pb.elapsed);text(c,timer,g.left,g.barY-12*u,12*u,p.w/2);text(c,formatTime(pb.total),g.right,g.barY-12*u,12*u,p.w/2,ink,500,'right');
 for(const b of g.buttons)icon(c,b.id==='play'&&playing?'pause':b.kind,b.x,b.y,22*u);
 const info=l.compact?{x:d.x,y:d.y,w:d.w*.44,h:d.h}:{x:d.x,y:p.y+p.h+28*u,w:d.w,h:d.h-454*u};
 text(c,'OUR STORY',info.x,info.y+23*u,14*u,info.w);text(c,date[0]||'TOGETHER',info.x,info.y+76*u,48*u,info.w,ink,600);text(c,'Every moment, on repeat.',info.x,info.y+103*u,13*u,info.w);
 const media={x:info.x,y:info.y+125*u,w:info.w,h:Math.max(44*u,Math.min(110*u,info.h-145*u))};if(media.y+media.h<f.y+f.h-18*u)crop(c,media,l,45*u);
 if(s.credit.trim())text(c,'© '+s.credit.trim(),WIDTH-44*u,HEIGHT-15*u,13*u,WIDTH-88*u,'#fff',500,'right');
}
