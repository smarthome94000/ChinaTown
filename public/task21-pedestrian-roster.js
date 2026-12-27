// Task 21: staged roster; does not spawn NPCs until rigged assets and sidewalk paths are validated.
export const CHARACTER_IDS=Object.freeze(['blue-athlete','jeans-girl','cat-outfit','red-floral','teal-hoodie-boy','blue-floral']);
export const STREET_NAMES=Object.freeze(['Powell St','Stockton St','Grant Ave','Kearny St','Montgomery St']);
export const LONG_ROUTE_ID='waymo-1';
function random(seed){
 let state=seed>>>0;
 return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
}
function shuffle(items,rng){
 const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
// Each side is relative to the direction of travel along the street/route.
// Balanced random assignment prevents a group from all spawning on the same side.
function sides(n,rng){return shuffle(Array.from({length:n},(_,i)=>i<n/2?'left':'right'),rng);}
export function task21Roster(seed=20261227){
 const rng=random(seed),roster=[],loopSides=sides(30,rng);
 for(let i=0;i<30;i++){
  const design=CHARACTER_IDS[i%6],copy=Math.floor(i/6);
  roster.push({id:design+'-loop-'+(copy+1),design,routeId:LONG_ROUTE_ID,
   mode:'continuous-loop',side:loopSides[i],startFraction:(i+0.5)/30,
   gaitPhase:rng(),pedestrianOnly:true});
 }
 for(const street of STREET_NAMES){
  const streetSides=sides(6,rng),slots=shuffle([0,1,2,3,4,5],rng);
  CHARACTER_IDS.forEach((design,i)=>roster.push({id:design+'-'+street,design,
   routeId:street,mode:'north-south-return',side:streetSides[i],
   startFraction:(slots[i]+0.5)/6,gaitPhase:rng(),pedestrianOnly:true}));
 }
 return roster;
}
// Route planner contract: use the existing WAYMO_WAYPOINTS (Route 1), not
// BLUE_WAYMO_WAYPOINTS (Route 2), and derive two continuous sidewalk paths.
// Start fractions refer to arc length, not waypoint indices. Never apply
// trafficPose to a pedestrian; vehicle centerlines are not walking paths.
// Connect sidewalk segments only at verified pedestrian crossings, if available.
// No live spawning until routes, crossing behavior, collision avoidance,
// and the six rigged models with walk clips are verified.
