// Keep the uploaded bitmap intact; only its presentation changes.
export function imagePlacement(imageWidth,imageHeight,rect,transform={}){
 const fit=transform.fit==='cover'?Math.max:Math.min;
 // A rectangle that fits a circle's bounding square can still lose its top corners.
 // Inscribe the full bitmap in the circle when the user selects contain.
 const base=transform.clip==='circle'&&transform.fit!=='cover'
  ?Math.min(rect.w,rect.h)*.98/Math.hypot(imageWidth,imageHeight)
  :fit(rect.w/imageWidth,rect.h/imageHeight);
 const scale=base*(transform.zoom??1);
 const w=imageWidth*scale,h=imageHeight*scale;
 return{x:rect.x+(rect.w-w)/2+(transform.panX||0),y:rect.y+(rect.h-h)/2+(transform.panY||0),w,h};
}
