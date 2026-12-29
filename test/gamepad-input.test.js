import test from 'node:test';import assert from 'node:assert/strict';
import {analogStick,readDesktopPad} from '../public/gamepad-input.js';
import {readFileSync} from 'node:fs';
test('desktop gamepad polls safely and ignores drift',()=>{
 assert.deepEqual(analogStick(.01,-.05),[0,0]);
 assert.deepEqual(readDesktopPad([null]),{moveX:0,moveY:0,lookX:0,lookY:0,run:false,interact:false});
 assert.ok(Math.hypot(...analogStick(1,1))<=1.00001);
});
test('left/right sticks and A/Cross interact are independent',()=>{
 const buttons=Array.from({length:17},()=>({pressed:false}));buttons[0].pressed=true;buttons[10].pressed=true;
 const p=readDesktopPad([{connected:true,axes:[0,-1,1,0],buttons}]);
 assert.deepEqual(p,{moveX:0,moveY:-1,lookX:1,lookY:0,run:true,interact:true});
 const game=readFileSync('public/game.js','utf8');assert.match(game,/mode==='first'&&!renderer\.xr\.isPresenting/);assert.match(game,/pad\.interact&&!padInteractDown/);
});
