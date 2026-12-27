// Traditional Chinese signage inspired by neighborhood business districts; generic, original shop signs.
export const SIGN_PALETTES=[
 {bg:'#aa1d26',fg:'#fff1b7',border:'#e8ba52'}, {bg:'#eac34a',fg:'#9b1f26',border:'#9b1f26'},
 {bg:'#163f68',fg:'#f7f2dc',border:'#9bc8df'}, {bg:'#b5366d',fg:'#fff4ed',border:'#f2a9be'},
 {bg:'#175944',fg:'#f7df8a',border:'#e4c86a'}, {bg:'#f3e9cf',fg:'#992b2d',border:'#b4513e'},
 {bg:'#b85324',fg:'#fff3dc',border:'#f4ce8a'}, {bg:'#472d68',fg:'#ffefb8',border:'#bfa5d1'}
];
export const BUSINESS_TYPES=[
 ['茶葉專賣','TEA SHOP'],['海鮮酒家','SEAFOOD RESTAURANT'],['美髮沙龍','HAIR SALON'],
 ['印刷服務','PRINTING'],['傳統餅家','BAKERY'],['中式糕點','PASTRY SHOP'],
 ['文具用品','STATIONERY & SUPPLIES'],['旅遊紀念品','SOUVENIR SHOP'],['日用雜貨','GENERAL SUPPLIES'],
 ['港式茶餐廳','HONG KONG CAFE'],['手工點心','DIM SUM'],['新鮮果菜','PRODUCE MARKET'],
 ['中藥材行','HERBAL SHOP'],['珠寶玉器','JADE & JEWELRY'],['中華書店','BOOKSTORE'],
 ['鮮花禮品','FLOWERS & GIFTS'],['家居用品','HOME SUPPLIES'],['手工麵館','NOODLE HOUSE'],
 ['服裝精品','CLOTHING'],['甜品糖水','DESSERT SHOP']
].map(([han,en],i)=>({han,en,style:i%SIGN_PALETTES.length}));
const blockOrders=new Map();
function shuffledBlock(col,row){const key=col+','+row;if(blockOrders.has(key))return blockOrders.get(key);let state=Math.imul(col+991,73856093)^Math.imul(row+113,19349663);const a=BUSINESS_TYPES.map((_,i)=>i);for(let i=a.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[a[i],a[j]]=[a[j],a[i]];}blockOrders.set(key,a);return a;}
export function businessFor(x,z,shop){const col=Math.floor(x/90),row=Math.floor(-z/80),slot=Math.max(0,Math.min(2,Math.round((x-col*90-25)/20)))+((-z-row*80)>40?3:0),i=shuffledBlock(col,row)[slot];return shop?{han:shop.han,en:shop.name.toUpperCase(),style:i%SIGN_PALETTES.length}:BUSINESS_TYPES[i];}
export function fasciaPlacement(f){return f.axis==='z'?[f.center,3.75,f.face+f.side*.24,6.96,1.16,f.side===1?0:Math.PI]:[f.face+f.side*.24,3.75,f.center,6.96,1.16,f.side*Math.PI/2];}
export function businessFaces(x,z,w,d,front,side){const faces=[{axis:'z',side:front,face:z+front*d/2,center:x,span:w}];if(side)faces.push({axis:'x',side,face:x+side*w/2,center:z,span:d});return faces;}
export function bladePlacement(f){const along=f.center-f.span*.23,depth=1.62,y=6.25,h=4.15;
 return f.axis==='z'?{body:[along,y,f.face+f.side*depth/2,.16,h,depth],planes:[{x:along+.085,y,z:f.face+f.side*depth/2,rotation:Math.PI/2},{x:along-.085,y,z:f.face+f.side*depth/2,rotation:-Math.PI/2}],brackets:[4.55,7.95].map(v=>[along,v,f.face+f.side*depth/2,.12,.12,depth]),w:depth-.04,h:h-.06}:
 {body:[f.face+f.side*depth/2,y,along,depth,h,.16],planes:[{x:f.face+f.side*depth/2,y,z:along+.085,rotation:0},{x:f.face+f.side*depth/2,y,z:along-.085,rotation:Math.PI}],brackets:[4.55,7.95].map(v=>[f.face+f.side*depth/2,v,along,depth,.12,.12]),w:depth-.04,h:h-.06};
}

// Bush/Grant NE corner: remove only the lowest balcony covering the GENERAL SUPPLIES fascia.
export function allowBusinessBalcony(x,z,floor){return !(x===288&&z===-107&&floor===0);}
