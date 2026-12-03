// Keep the uploaded bitmap intact; only its presentation changes.
export function imagePlacement(imageWidth,imageHeight,rect,transform={}){
 const fit=transform.fit==='cover'?Math.max:Math.min;
 const scale=fit(rect.w/imageWidth,rect.h/imageHeight)*(transform.zoom??1);
 const w=imageWidth*scale,h=imageHeight*scale;
 return{x:rect.x+(rect.w-w)/2+(transform.panX||0),y:rect.y+(rect.h-h)/2+(transform.panY||0),w,h};
}
