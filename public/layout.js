export const STEP_X=90,STEP_Z=80,COLS=6,ROWS=10;
export const CITY_WIDTH=COLS*STEP_X,CITY_DEPTH=ROWS*STEP_Z;
export const GATE_COL=COLS/2,GATE_ROW=1,GATE_X=GATE_COL*STEP_X,BUSH_Z=-GATE_ROW*STEP_Z,GATE_Z=BUSH_Z-19,SPAWN_X=GATE_X,SPAWN_Z=BUSH_Z+16;
// Corner columns beyond the north Bush sidewalk, clear of both travel lanes.
export const GRANT_ROAD_HALF=4,GRANT_BUILDING_EDGE=8,BUSH_SIDEWALK_EDGE=15;
export const GATE_POSTS=[-7.45,-4.55,4.55,7.45],GATE_LIONS=[-1,1].map(side=>side*(GRANT_ROAD_HALF+.32564+2*.0254)),GATE_LANTERNS=[-7.45,7.45];
// South-facing pair: half the pillar depth, one inch of air, half the pedestal depth.
export const GATE_LION_Z=GATE_Z+.85/2+.0254+.32576558;
export function gateColliders(){return [...GATE_POSTS.map(dx=>({x:GATE_X+dx,z:GATE_Z,w:.75,d:.85})),...GATE_LIONS.map(dx=>({x:GATE_X+dx,z:GATE_LION_Z,w:.65,d:.65})),...GATE_LANTERNS.map(dx=>({x:GATE_X+dx,z:GATE_Z-4,w:.65,d:.65}))];}
export const keepHydrant=(row,col)=>!(row===GATE_ROW&&col===GATE_COL);
export const SHOP_COL=GATE_COL-1;
export const northSouth=['Mason St','Powell St','Stockton St','Grant Ave','Kearny St','Montgomery St','Sansome St'];
export const eastWest=['Sutter St','Bush St','Pine St','California St','Sacramento St','Clay St','Washington St','Jackson St','Pacific Ave','Broadway','Vallejo St'];
export const shops=[
['Jade Garden Tea','茗茶','Jasmine tea · $4','Oolong tea · $5','Welcome! Take a moment and enjoy the tea.'],
['Golden Harvest Market','金穀市場','Mandarins · $3','Fresh bok choy · $2','Good morning! Our fruit just arrived.'],
['Lotus Bakery','蓮花餅家','Egg tart · $3','Pineapple bun · $3','Hello! The buns are fresh today.'],
['Red Lantern Books','紅燈書店','Local history · $12','Travel guide · $8','Feel free to browse the shelves.'],
['Pearl Noodle House','珍珠麵館','Wanton noodles · $11','Vegetable noodles · $10','Welcome! Have a look at our menu.'],
['Cloud Mountain Gifts','雲山禮品','Paper lantern · $8','Tea cup · $6','Happy to see you. Enjoy your visit!'],
['Good Fortune Florist','吉祥花店','Orchids · $15','Chrysanthemums · $8','The flowers are especially lovely today.'],
['Moon Bridge Café','月橋咖啡','Milk tea · $5','Sesame pastry · $4','Hello, neighbor. Take your time.']
].map(([name,han,a,b,greeting],row)=>({name,han,items:[a,b],greeting,row,x:GATE_X-20,z:-row*STEP_Z-8}));
// The three additional walk-in merchants at Bush & Grant. The original eight remain first.
shops.push(
 {corner:'NE',row:GATE_ROW,col:GATE_COL,half:0,slot:0,name:'General Supplies',han:'日用雜貨',items:['Notebook · $3','Reusable bag · $5'],greeting:'Welcome! Browse our everyday supplies.',x:GATE_X+18,z:BUSH_Z-27},
 {corner:'SW',row:GATE_ROW-1,col:GATE_COL-1,half:1,slot:2,name:'Noodle House',han:'手工麵館',items:['Handmade noodles · $12','Tea · $3'],greeting:'Welcome! Our noodles are made fresh.',x:GATE_X-18,z:BUSH_Z+27},
 {corner:'SE',row:GATE_ROW-1,col:GATE_COL,half:1,slot:0,name:'Bookstore',han:'中華書店',items:['Neighborhood guide · $8','Calligraphy book · $12'],greeting:'Welcome! Take your time exploring our books.',x:GATE_X+18,z:BUSH_Z+27}
);
export function identify(x,z){return northSouth[Math.max(0,Math.min(COLS,Math.round(x/STEP_X)))]+' & '+eastWest[Math.max(0,Math.min(ROWS,Math.round(-z/STEP_Z)))];}
export const bounds={minX:-14,maxX:CITY_WIDTH+14,minZ:-CITY_DEPTH-14,maxZ:26};
export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function blocked(x,z,rects,r=.36){return rects.some(b=>x+r>b.x-b.w/2&&x-r<b.x+b.w/2&&z+r>b.z-b.d/2&&z-r<b.z+b.d/2)}
