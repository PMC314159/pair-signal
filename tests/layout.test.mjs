import test from 'node:test';
import assert from 'node:assert/strict';
import {RATIOS} from '../dist/model.js';
import {sceneLayout,playerLayout} from '../dist/layout.js';

test('art, sidebar and player stay inside the frame at every supported ratio',()=>{
 for(const [ratio,[w,h]]of Object.entries(RATIOS)){
  const l=sceneLayout(w,h),f=l.frame;
  for(const key of['hero','rail','side','player','notch']){
   const r=l[key];assert.ok(r.w>0&&r.h>0,`${ratio} ${key} dimensions`);
   assert.ok(r.x>=f.x&&r.y>=f.y&&r.x+r.w<=f.x+f.w&&r.y+r.h<=f.y+f.h,`${ratio} ${key} containment`);
  }
  const p=playerLayout(w,h);
  for(const b of p.buttons){assert.ok(b.x>p.left&&b.x<p.right,`${ratio} button ${b.id}`);assert.ok(b.y>p.barY,`${ratio} controls below progress`)}
  for(let i=1;i<p.buttons.length;i++)assert.ok(p.buttons[i].x-p.buttons[i-1].x>56*p.u,`${ratio} disjoint click targets`);
 }
});
