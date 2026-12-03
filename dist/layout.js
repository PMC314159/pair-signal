// Rendering and pointer targets use the same ratio-aware coordinates.
export function sceneLayout(width,height){
 const compact=width/height<1.15,u=width/(compact?1000:1600),m=42*u;
 const frame={x:m,y:m,w:width-2*m,h:height-2*m},rail={x:m+14*u,y:m+14*u,w:92*u,h:frame.h-28*u};
 const hero={x:m+126*u,y:m+20*u,w:frame.w-(compact?146:452)*u,h:frame.h-(compact?324:40)*u};
 const side=compact?{x:hero.x,y:hero.y+hero.h+20*u,w:hero.w,h:264*u}:{x:hero.x+hero.w+26*u,y:hero.y,w:260*u,h:hero.h};
 const player=compact?{x:side.x+side.w*.49,y:side.y,w:side.w*.51,h:side.h}:{x:side.x,y:side.y+126*u,w:side.w,h:300*u};
 const notch={x:hero.x,y:hero.y+hero.h-192*u,w:Math.min(hero.w*.44,300*u),h:192*u};
 return{u,compact,frame,rail,hero,side,player,notch};
}
export function playerLayout(width,height){
 const l=sceneLayout(width,height),{u,player:p}=l,center=p.x+p.w/2;
 const barY=p.y+p.h-92*u,controlsY=p.y+p.h-42*u;
 return{u,left:p.x+24*u,right:p.x+p.w-24*u,barY,controlsY,
  buttons:[{id:'previous',kind:'previous',x:center-76*u,y:controlsY},{id:'play',kind:'play',x:center,y:controlsY},{id:'next',kind:'next',x:center+76*u,y:controlsY}],
  fullscreen:{x:l.hero.x+l.hero.w-30*u,y:l.hero.y+30*u}};
}
