import test from 'node:test';
import assert from 'node:assert/strict';
import {newYearMoonAlpha,newYearSunAlpha,NEW_YEAR_ART_ENABLED} from '../public/day-night-cycle.js';
import sun from '../public/new-year-sun-art.js';
import moon from '../public/new-year-moon-art.js';
test('New Year user artwork and transparent corners',()=>{assert(NEW_YEAR_ART_ENABLED);for(const uri of [sun,moon])assert(uri.startsWith('data:image/webp;base64,'));for(const [x,y] of [[0,0],[1,1],[0,1],[1,0]]){assert.equal(newYearMoonAlpha(x,y),0);assert.equal(newYearSunAlpha(x,y),0);}assert.equal(newYearMoonAlpha(.5,.5),1);assert.equal(newYearSunAlpha(.5,.5),1);assert.equal(newYearSunAlpha(.5,.93),1);});
