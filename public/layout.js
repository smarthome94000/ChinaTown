export const STEP_X=90,STEP_Z=80,COLS=6,ROWS=10;
export const CITY_WIDTH=COLS*STEP_X,CITY_DEPTH=ROWS*STEP_Z;
export const GATE_COL=COLS/2,GATE_ROW=1,GATE_X=GATE_COL*STEP_X,GATE_Z=-GATE_ROW*STEP_Z,SPAWN_X=GATE_X,SPAWN_Z=GATE_Z+16;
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
export function identify(x,z){return northSouth[Math.max(0,Math.min(COLS,Math.round(x/STEP_X)))]+' & '+eastWest[Math.max(0,Math.min(ROWS,Math.round(-z/STEP_Z)))];}
export const bounds={minX:-14,maxX:CITY_WIDTH+14,minZ:-CITY_DEPTH-14,maxZ:26};
export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function blocked(x,z,rects,r=.36){return rects.some(b=>x+r>b.x-b.w/2&&x-r<b.x+b.w/2&&z+r>b.z-b.d/2&&z-r<b.z+b.d/2)}
