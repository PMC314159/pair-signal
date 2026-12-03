import test from 'node:test';
import assert from 'node:assert/strict';
import {todayInSeoul,dayDifference,rollingDay,formatDay} from '../dist/days.js';
import {sceneLayout} from '../dist/layout.js';
import {RATIOS} from '../dist/model.js';
import {imagePlacement} from '../dist/image-layout.js';

test('contain preserves the whole bitmap for tall and wide uploads without changing its ratio',()=>{
 const rect={x:100,y:80,w:1200,h:640};
 for(const [w,h]of[[300,1600],[2000,500],[1200,640]]){
  const p=imagePlacement(w,h,rect,{zoom:1,fit:'contain'});
  assert.ok(Math.abs(p.w/p.h-w/h)<1e-9);
  assert.ok(p.x>=rect.x&&p.y>=rect.y&&p.x+p.w<=rect.x+rect.w+.01&&p.y+p.h<=rect.y+rect.h+.01);
 }
 const crop=imagePlacement(300,1600,rect,{zoom:1,fit:'cover'});
 assert.ok(crop.w>=rect.w&&crop.h>=rect.h);
 const moved=imagePlacement(300,1600,rect,{zoom:1,fit:'contain',panX:31,panY:-18});
 const base=imagePlacement(300,1600,rect,{zoom:1,fit:'contain'});
 assert.equal(moved.x-base.x,31);assert.equal(moved.y-base.y,-18);
});

test('profile contain keeps every image corner inside the circular mask',()=>{
 const r={x:10,y:20,w:48,h:48},cx=r.x+24,cy=r.y+24;
 for(const [w,h]of[[400,400],[300,1200],[1600,300]]){
  const p=imagePlacement(w,h,r,{fit:'contain',clip:'circle',zoom:1});
  for(const x of[p.x,p.x+p.w])for(const y of[p.y,p.y+p.h])assert.ok(Math.hypot(x-cx,y-cy)<24);
  assert.ok(Math.abs(p.w/p.h-w/h)<1e-9);
 }
});

test('D-day uses calendar days and Korean midnight, including leap years',()=>{
 assert.equal(todayInSeoul(new Date('2026-12-02T14:59:59Z')),'2026-12-02');
 assert.equal(todayInSeoul(new Date('2026-12-02T15:00:00Z')),'2026-12-03');
 assert.equal(dayDifference('2024-02-28','2024-03-01'),2);
 assert.equal(dayDifference('2026-05-24','2026-12-03'),193);
 assert.ok(Number.isNaN(dayDifference('2026-02-30','2026-12-03')));
});

test('rolls the configured last days and lands exactly on today',()=>{
 assert.equal(rollingDay('2026-05-24','2026-12-03',10,0).value,183);
 assert.equal(rollingDay('2026-05-24','2026-12-03',10,1).value,193);
 assert.equal(rollingDay('2026-05-24','2026-12-03',30,0).value,163);
 assert.equal(rollingDay('2026-12-01','2026-12-03',10,0).value,0);
 assert.equal(rollingDay('2026-12-03','2026-12-03',10,1).value,0);
 assert.equal(rollingDay('2026-05-24','2026-12-03',0,.5).value,193);
 assert.equal(rollingDay('2026-12-13','2026-12-03',10,0).value,-20);
 assert.equal(rollingDay('2026-12-13','2026-12-03',10,1).value,-10);
 assert.equal(formatDay(-10),'D−10');assert.equal(formatDay(193),'D+193');
 assert.equal(rollingDay('','2026-12-03',10,1),null);
});

test('every ratio keeps all independent illustrations and D-day inside the frame',()=>{
 for(const [ratio,[w,h]]of Object.entries(RATIOS)){
  const l=sceneLayout(w,h),f=l.frame;
  assert.equal(l.cover.w,l.cover.h,ratio+' square album cover');
  assert.equal(l.music.w,l.days.w,ratio+' matching music and D-day widths');
  assert.equal(l.music.w,l.quote.w,ratio+' matching dialogue width');
  if(!l.compact){assert.equal(l.music.x,l.days.x);assert.equal(l.music.x,l.quote.x)}
  const top=l.cover.y-l.music.y,left=l.cover.x-l.music.x,right=l.music.x+l.music.w-l.cover.x-l.cover.w;
  assert.ok(Math.abs(top-left)<1e-8&&Math.abs(left-right)<1e-8,ratio+' equal album gutters');
  assert.ok(l.days.h<=86*l.u,ratio+' compact D-day');
  for(const key of['rail','avatar','hero','music','cover','media','quote','reply','days']){
   const r=l[key];assert.ok(r.w>0&&r.h>0,ratio+' '+key+' dimensions');
   assert.ok(r.x>=f.x&&r.y>=f.y&&r.x+r.w<=f.x+f.w+.01&&r.y+r.h<=f.y+f.h+.01,ratio+' '+key+' containment');
  }
 }
});
