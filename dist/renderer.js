export const WIDTH=1600, HEIGHT=900, DURATION=6;
const font=(size,weight=700)=>`${weight} ${size}px "DM Sans", "Noto Sans KR", sans-serif`;
const makeCanvas=()=>{const c=document.createElement('canvas');c.width=WIDTH;c.height=HEIGHT;return c};
const original=makeCanvas(),mono=makeCanvas(),mask=makeCanvas();
let cacheKey='',cacheImage=null;
function background(s,image){const key=[s.zoom,s.panX,s.panY,s.gray,s.blur].join();if(cacheKey===key&&cacheImage===image)return;cacheKey=key;cacheImage=image;
 for(const [target,gray]of[[original,0],[mono,s.gray]]){const c=target.getContext('2d');c.clearRect(0,0,WIDTH,HEIGHT);c.fillStyle='#343434';c.fillRect(0,0,WIDTH,HEIGHT);if(!image)continue;
 const scale=Math.max(WIDTH/image.width,HEIGHT/image.height)*s.zoom,w=image.width*scale,h=image.height*scale;
 c.save();c.filter=`grayscale(${gray}%) blur(${s.blur}px)`;c.drawImage(image,(WIDTH-w)/2+s.panX,(HEIGHT-h)/2+s.panY,w,h);c.restore();}}
const clamp=v=>Math.max(0,Math.min(1,v));
function motion(time,delay,dx,dy){const q=clamp((time-delay)/.8),p=1-Math.pow(1-q,3);return{alpha:clamp(q*3),dx:dx*(1-p),dy:dy*(1-p)}}
function fitted(c,value,size,width,weight=900){c.font=font(size,weight);while(size>12&&c.measureText(value).width>width)c.font=font(--size,weight);return c.font}
function type(c,s,value,x,y,size,max,time,delay,dx=0,dy=100,weight=900){if(!value)return;const p=motion(time,delay,dx,dy);if(!p.alpha)return;x+=p.dx;y+=p.dy;c.save();c.globalAlpha=p.alpha;const f=fitted(c,value,size,max,weight);c.font=f;
 if(s.textColor){const m=mask.getContext('2d');m.clearRect(0,0,WIDTH,HEIGHT);m.globalCompositeOperation='source-over';m.font=f;m.fillStyle='#fff';m.fillText(value,x,y);m.globalCompositeOperation='source-in';m.drawImage(original,0,0);m.globalCompositeOperation='source-over';c.lineJoin='round';c.strokeStyle='#ffffffe8';c.lineWidth=size>=60?2.5:1.3;c.strokeText(value,x,y);c.drawImage(mask,0,0)}else{c.fillStyle='#fff';c.shadowColor='#0009';c.shadowBlur=6;c.fillText(value,x,y)}c.restore();}
function label(c,value,x,y,size=20,color='#fff',max=1400,align='left'){c.save();c.textAlign=align;c.font=fitted(c,value,size,max,500);c.fillStyle=color;c.shadowColor='#0008';c.shadowBlur=4;c.fillText(value,x,y);c.restore()}
export function focusBox(s,index){return index===2?{x:s.focus2X,y:s.focus2Y,w:s.focus2W,h:s.focus2H}:{x:s.focusX,y:s.focusY,w:s.focusW,h:s.focusH}}
function colorBox(c,s,box,time,delay,fromX,fromY,selected){const p=motion(time,delay,fromX,fromY);if(!p.alpha)return;const x=box.x+p.dx,y=box.y+p.dy;c.save();c.globalAlpha=p.alpha;c.beginPath();c.rect(x,y,box.w,box.h);c.clip();c.drawImage(original,0,0);c.restore();c.save();c.globalAlpha=p.alpha;c.strokeStyle='#fffffff0';c.lineWidth=2;c.strokeRect(x,y,box.w,box.h);const handle=selected?11:8;for(const [a,b]of[[x,y],[x+box.w,y],[x,y+box.h],[x+box.w,y+box.h]]){c.fillStyle='#fff';c.fillRect(a-handle/2,b-handle/2,handle,handle)}c.restore()}
export function renderScene(c,s,image,time=DURATION,{editing=false,selectedBox=1,playing=false}={}){background(s,image);c.clearRect(0,0,WIDTH,HEIGHT);c.drawImage(mono,0,0);
 if(s.focusEnabled)colorBox(c,s,focusBox(s,1),time,.15,-650,-60,editing&&selectedBox===1);
 if(s.focus2Enabled)colorBox(c,s,focusBox(s,2),time,.65,600,-160,editing&&selectedBox===2);
 let x=64,y=685,limit=1470;if(s.layout==='focus'){x=620;y=245;limit=910}else if(s.layout==='track'){x=170;y=510;limit=1260}
 type(c,s,s.pair,x,y,s.typeSize,limit,time,1.15,-500,0);
 type(c,s,s.title,x+4,y+66,42,limit,time,1.65,0,150,700);
 type(c,s,[s.nameA,s.nameB].filter(Boolean).join('  ×  '),65,92,33,1100,time,2.05,0,-150,700);
 if(s.date)label(c,s.date.replaceAll('-','. '),1535,90,23,'#fff',350,'right');
 const p=motion(time,2.35,350,0);c.save();c.globalAlpha=p.alpha;label(c,s.tags,65+p.dx,HEIGHT-109,21,'#fff',1450);c.restore();
 const progress=clamp(time/DURATION),barY=814;c.save();c.lineWidth=3;c.strokeStyle='#ffffff80';c.beginPath();c.moveTo(65,barY);c.lineTo(1535,barY);c.stroke();if(progress>0){c.strokeStyle=s.accent;c.beginPath();c.moveTo(65,barY);c.lineTo(65+1470*progress,barY);c.stroke()}c.fillStyle='#fff';c.beginPath();c.arc(65+1470*progress,barY,5,0,Math.PI*2);c.fill();
 if(playing){c.fillRect(69,845,5,23);c.fillRect(80,845,5,23)}else{c.beginPath();c.moveTo(68,844);c.lineTo(68,869);c.lineTo(89,856);c.closePath();c.fill()}
 c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(122,845);c.lineTo(122,868);c.moveTo(126,856);c.lineTo(143,845);c.lineTo(143,868);c.closePath();c.stroke();c.restore();
 label(c,[s.song,s.artist].filter(Boolean).join('  /  '),175,863,21,'#fff',890);label(c,`00:${String(Math.min(6,Math.floor(time))).padStart(2,'0')} / 00:06`,1090,863,19,'#fff',190);
 if(s.credit.trim())label(c,'© '+s.credit.trim(),1535,866,18,'#fff',270,'right');
}
