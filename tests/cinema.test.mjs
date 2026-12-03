import test from 'node:test';
import assert from 'node:assert/strict';
import {todayInSeoul,dayDifference,rollingDay,formatDay} from '../dist/days.js';
import {sceneLayout} from '../dist/layout.js';
import {RATIOS} from '../dist/model.js';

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
  assert.ok(l.days.h<=86*l.u,ratio+' compact D-day');
  for(const key of['rail','avatar','hero','music','cover','media','quote','reply','days']){
   const r=l[key];assert.ok(r.w>0&&r.h>0,ratio+' '+key+' dimensions');
   assert.ok(r.x>=f.x&&r.y>=f.y&&r.x+r.w<=f.x+f.w+.01&&r.y+r.h<=f.y+f.h+.01,ratio+' '+key+' containment');
  }
 }
});
