import test from 'node:test';
import assert from 'node:assert/strict';
import {BLACK_AVATAR_ID,DEFAULT_AVATAR_ID,motionState} from '../public/task40-black-avatar.js';
import {PLAYER_AVATARS,validAvatar} from '../public/task21-player-avatars.js';
test('Black Boy is the registered default',()=>assert.equal(DEFAULT_AVATAR_ID,BLACK_AVATAR_ID));
test('standing motion states use speed and hysteresis',()=>{
 assert.equal(motionState(0),'Idle');assert.equal(motionState(.1),'Idle');
 assert.equal(motionState(.23),'Walk');assert.equal(motionState(.15,'Walk'),'Walk');
 assert.equal(motionState(3.7),'Walk');assert.equal(motionState(7),'Run');
 assert.equal(motionState(4.8,'Run'),'Run');assert.equal(motionState(4.5,'Run'),'Walk');
 assert.equal(motionState(.02,'Walk'),'Idle');assert.equal(motionState(7,'Run','sit'),'Idle');
});

test('Avatar button order and existing IDs remain intact',()=>{
 assert.equal(PLAYER_AVATARS[0].id,DEFAULT_AVATAR_ID);assert.equal(PLAYER_AVATARS[0].name,'Black Boy');
 assert.equal(PLAYER_AVATARS[1].id,2);assert.equal(PLAYER_AVATARS[1].name,'Blue Walker');
 assert.deepEqual(PLAYER_AVATARS.slice(1).map(a=>a.id),[2,4,5,6,7,8,9,10,11,12,14,18]);
 assert.equal(validAvatar(BLACK_AVATAR_ID),true);assert.equal(validAvatar(-1),false);
});
