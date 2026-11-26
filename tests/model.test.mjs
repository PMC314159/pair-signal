import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTime,formatTime,playback,exportSize,RATIOS} from '../dist/model.js';
import {revealText,splitLines} from '../dist/typography.js';

test('accept seconds, minutes and hours while rejecting invalid time fields',()=>{
 assert.equal(parseTime('90'),90);assert.equal(parseTime('01:30'),90);
 assert.equal(parseTime('1:02:03'),3723);assert.equal(parseTime('00:00.5'),.5);
 for(const value of['','abc','-1','1:60','1:2:90','1::2'])assert.ok(Number.isNaN(parseTime(value)),value);
 assert.equal(formatTime(3723),'1:02:03');assert.equal(formatTime(0),'00:00');
});

test('typewriter preserves complete Korean and emoji characters across line breaks',()=>{
 const text='가👩‍🚀\n나';
 assert.equal(revealText(text,0),'');
 assert.equal(revealText(text,.5),'가👩‍🚀');
 assert.equal(revealText(text,1),text);
 assert.equal(revealText(text,2),text);
 assert.deepEqual(splitLines('첫 줄\r\n\r\n마지막 줄'),['첫 줄','','마지막 줄']);
});
test('calculate progress from user times and stop exactly at the total',()=>{
 const s={totalTime:'00:20',startTime:'00:05'};
 assert.deepEqual(playback(s,5),{total:20,elapsed:10,remaining:10,progress:.5});
 assert.deepEqual(playback(s,30),{total:20,elapsed:20,remaining:0,progress:1});
 assert.equal(playback({...s,startTime:'2:00'},0).progress,1);
 assert.equal(playback(s,-100).progress,0);
});
test('all ratios export even video dimensions and matching PNG geometry',()=>{
 for(const [ratio,[w,h]]of Object.entries(RATIOS)){
  assert.deepEqual(exportSize(ratio,'png',2),[w*2,h*2]);
  const [vw,vh]=exportSize(ratio,'mp4');assert.equal(vw%2,0);assert.equal(vh%2,0);assert.equal(vw/vh,w/h);
  const [gw,gh]=exportSize(ratio,'gif');assert.ok(Math.max(gw,gh)<=800);assert.equal(gw/gh,w/h);
 }
});
