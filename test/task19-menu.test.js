import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installMenuToggle} from '../public/menu.js';
test('Task 19 collapses and restores menu, releases touch movement and closes an open panel',()=>{
 const state=new Set(),attrs={},toggle={textContent:'',setAttribute:(k,v)=>attrs[k]=v,addEventListener:(name,fn)=>toggle.click=fn};
 const panel={hidden:false};let released=0;const elements={menuToggle:toggle,panel,close:{click:()=>panel.hidden=true}};
 const doc={getElementById:id=>elements[id],querySelectorAll:()=>[{dispatchEvent:e=>{assert.equal(e.type,'pointercancel');released++}}],body:{classList:{toggle:(name,value)=>value?state.add(name):state.delete(name)}}};
 const menu=installMenuToggle(doc);assert.equal(toggle.textContent,'Hide Menu');assert.equal(attrs['aria-expanded'],'true');
 toggle.click();assert.ok(menu.hidden);assert.equal(toggle.textContent,'Show Menu');assert.equal(attrs['aria-expanded'],'false');assert.ok(state.has('menu-hidden'));assert.equal(released,1);assert.ok(panel.hidden);
 toggle.click();assert.ok(!menu.hidden);assert.ok(!state.has('menu-hidden'));assert.equal(attrs['aria-expanded'],'true');
});
test('Task 19 removes visible bottom info bar and hides only requested overlays, not top-left information or canvas',()=>{
 const html=readFileSync('public/index.html','utf8'),css=readFileSync('public/style.css','utf8');
 assert.ok(!html.includes('<footer>'));assert.ok(!html.includes('60 city blocks · 10 × 6 grid'));assert.match(html,/id="status" class="diagnostic-status"/);assert.match(html,/id="location"/);assert.match(html,/class="brand"/);
 const rule=css.match(/body\.menu-hidden #menuControls[^{}]+\{display:none!important\}/)?.[0];assert.ok(rule);for(const id of ['menuControls','mini','intro','touch','prompt'])assert.ok(rule.includes('#'+id));for(const id of ['location','world','menuToggle'])assert.ok(!rule.includes('#'+id));assert.ok(!rule.includes('.brand'));
});
