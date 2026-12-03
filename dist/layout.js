export function sceneLayout(width,height){
 const compact=width/height<1.15,u=width/(compact?1000:1600),m=(compact?80:200)*u;
 const frame={x:m,y:130*u,w:width-m*2,h:height-260*u};
 const rail={x:frame.x+12*u,y:frame.y+16*u,w:66*u,h:frame.h-32*u};
 const avatar={x:rail.x+9*u,y:rail.y+rail.h*.52,w:48*u,h:48*u};
 const hero={...frame};
 const side=compact?{x:frame.x+94*u,y:frame.y+frame.h-420*u,w:frame.w-112*u,h:400*u}:{x:frame.x+frame.w-284*u,y:frame.y+20*u,w:264*u,h:frame.h-40*u};
 const musicWidth=compact?Math.min(side.w*.43-20*u,side.h-128*u):side.w-28*u;
 const music={x:compact?side.x+(side.w*.43-musicWidth)/2:side.x+(side.w-musicWidth)/2,y:side.y,w:musicWidth,h:musicWidth+128*u};
 const albumSize=music.w-28*u;
 const cover={x:music.x+(music.w-albumSize)/2,y:music.y+14*u,w:albumSize,h:albumSize};
 const days=compact?{x:side.x+side.w*.47,y:side.y,w:side.w*.53,h:82*u}:{x:side.x,y:music.y+music.h+14*u,w:side.w,h:86*u};
 const quote=compact?{x:days.x,y:days.y+days.h+14*u,w:days.w,h:112*u}:{x:side.x,y:days.y+days.h+14*u,w:side.w,h:112*u};
 const media={x:quote.x+12*u,y:quote.y+14*u,w:30*u,h:30*u};
 const reply={x:quote.x+quote.w-42*u,y:quote.y+64*u,w:30*u,h:30*u};
 const caption={x:frame.x+102*u,y:compact?side.y-6*u:frame.y+frame.h-26*u,w:compact?frame.w-128*u:frame.w-416*u,h:52*u};
 const musicBar={left:music.x+20*u,right:music.x+music.w-20*u,y:music.y+music.h-65*u};
 const musicButtons=[{id:'musicBack',x:music.x+music.w/2-66*u,y:music.y+music.h-28*u},{id:'musicToggle',x:music.x+music.w/2,y:music.y+music.h-28*u},{id:'musicForward',x:music.x+music.w/2+66*u,y:music.y+music.h-28*u}];
 return{u,compact,frame,rail,avatar,hero,side,music,cover,days,quote,media,reply,caption,musicBar,musicButtons};
}
