import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pieceDimensions,PIECE_SEGMENTS,PIECE_INK,BODY_PALETTES,PIECE_FIELDS} from '../public/park-chess-piece-visuals.js';
import {parkChessTablePlan} from '../public/tea-garden.js';
import {CARPET_SPAN} from '../public/park-vr-chess-table.js';
import {COLORS,setup} from '../public/park-vr-chess-core.js';
test('rounded medallions fit the grid, stand above both surfaces and have a non-coplanar top',()=>{
 const {span,cell}=parkChessTablePlan(),r=cell*.42,d=pieceDimensions(r);
 assert.ok(d.half>.0035&&d.half<.006);
 assert.ok(d.faceRadius<d.radius&&d.faceY>d.half);
 assert.ok(2*d.radius<cell);
 assert.ok(2*d.radius*CARPET_SPAN/span<cell*CARPET_SPAN/span);
 assert.equal(d.profile[0][0],0);assert.equal(d.profile.at(-1)[0],0);
 assert.ok(PIECE_SEGMENTS<=32);
});
test('all four identity colors and the same 88 game pieces remain, with shared geometry and cached materials',()=>{
 assert.equal(new Set(PIECE_INK).size,4);assert.equal(COLORS.length,4);assert.equal(setup().filter(Boolean).length,88);
 const s=readFileSync('public/park-chess-piece-visuals.js','utf8'),table=readFileSync('public/park-vr-chess-table.js','utf8');
 assert.match(s,/new T.LatheGeometry/);assert.match(s,/bumpMap,bumpScale/);assert.match(s,/team=COLORS\[p.seat\]/);assert.match(s,/GLYPHS\[p.type\]/);
 assert.match(s,/labels.has\(key\)/);
 assert.match(table,/new T.Mesh\(geom,bodyMaterial\(p.seat\)\)/);
 assert.match(table,/disc.userData.pointId=id/);assert.match(table,/token.rotation.z=pieceFacing\(p.seat\)/);assert.match(table,/rug.add\(copy\)/);
});

test('north black, east pink, south blue, west gold cover the whole piece',()=>{
 assert.deepEqual(COLORS,['#242a30','#dc7ba9','#245fba','#d5a143']);
 assert.equal(new Set(BODY_PALETTES.map(p=>p[2])).size,4);
 assert.equal(new Set(PIECE_FIELDS).size,4);
 const source=readFileSync('public/park-chess-piece-visuals.js','utf8');
 assert.match(source,/const bodies=COLORS.map/);assert.match(source,/bodyMaterial=seat=>bodies\[seat\]/);
 assert.match(source,/circle\(ctx,72,PIECE_FIELDS\[p.seat\]/);
});
