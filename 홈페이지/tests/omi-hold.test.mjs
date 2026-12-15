import test from 'node:test';
import assert from 'node:assert/strict';
import {createHoldGesture} from '../omi-launcher.mjs';

function setup(){
 let pending=null,hidden=0,tapped=0;
 const gesture=createHoldGesture({onHold:()=>hidden++,onTap:()=>tapped++,setTimer:fn=>(pending=fn,1),clearTimer:()=>pending=null});
 return {gesture,fire:()=>pending?.(),state:()=>({hidden,tapped})};
}
test('short tap opens; holding hides and suppresses its trailing click',()=>{
 const s=setup();s.gesture.down(10,10);s.gesture.end();s.gesture.click();
 assert.deepEqual(s.state(),{hidden:0,tapped:1});
 s.gesture.down(10,10);s.fire();s.gesture.end();s.gesture.click();
 assert.deepEqual(s.state(),{hidden:1,tapped:1});
 s.gesture.down(10,10);s.gesture.end();s.gesture.click();
 assert.equal(s.state().tapped,2);
});
test('scrolling or cancelled touch does not hide the guide',()=>{
 const s=setup();s.gesture.down(0,0);s.gesture.move(0,20);s.fire();
 assert.equal(s.state().hidden,0);
 s.gesture.down(0,0);s.gesture.cancel();s.fire();assert.equal(s.state().hidden,0);
});
