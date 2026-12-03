export function sceneLayout(width,height){
 const compact=width/height<1.15,u=width/(compact?1000:1600),m=(compact?80:200)*u;
 const frame={x:m,y:130*u,w:width-m*2,h:height-260*u};
 const rail={x:frame.x+12*u,y:frame.y+16*u,w:66*u,h:frame.h-32*u};
 const avatar={x:rail.x+9*u,y:rail.y+rail.h*.52,w:48*u,h:48*u};
 const hero={x:frame.x+92*u,y:frame.y+16*u,w:frame.w-(compact?108:402)*u,h:frame.h-(compact?346:32)*u};
 const side=compact?{x:hero.x,y:hero.y+hero.h+16*u,w:hero.w,h:298*u}:{x:hero.x+hero.w+18*u,y:hero.y,w:276*u,h:hero.h};
 const music=compact?{x:side.x,y:side.y,w:side.w*.43,h:side.h}:{x:side.x,y:side.y,w:side.w,h:side.h*.58};
 const albumSize=Math.min(music.w-28*u,music.h-156*u);
 const cover={x:music.x+(music.w-albumSize)/2,y:music.y+14*u,w:albumSize,h:albumSize};
 const days=compact?{x:side.x+side.w*.47,y:side.y,w:side.w*.53,h:82*u}:{x:side.x,y:music.y+music.h+14*u,w:side.w,h:86*u};
 const quote=compact?{x:days.x,y:days.y+days.h+14*u,w:days.w,h:side.h-days.h-14*u}:{x:side.x,y:days.y+days.h+14*u,w:side.w,h:side.y+side.h-days.y-days.h-14*u};
 const media={x:quote.x+12*u,y:quote.y+14*u,w:30*u,h:30*u};
 const reply={x:quote.x+quote.w-42*u,y:quote.y+quote.h/2+10*u,w:30*u,h:30*u};
 const caption={x:hero.x+30*u,y:hero.y+hero.h-26*u,w:hero.w-60*u,h:52*u};
 const musicBar={left:music.x+20*u,right:music.x+music.w-20*u,y:music.y+music.h-65*u};
 const musicButtons=[{id:'musicBack',x:music.x+music.w/2-66*u,y:music.y+music.h-28*u},{id:'musicToggle',x:music.x+music.w/2,y:music.y+music.h-28*u},{id:'musicForward',x:music.x+music.w/2+66*u,y:music.y+music.h-28*u}];
 return{u,compact,frame,rail,avatar,hero,side,music,cover,days,quote,media,reply,caption,musicBar,musicButtons};
}
