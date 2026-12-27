import { foundationSpeakerFoot, frontierBoatmanFoot } from '../scene2d/actor-anchors';
import type { Destination } from './state';
import type { Point } from '../scene2d/navigation';
export const wellSideFoot = { x: 38, y: 87 };
// Leave room for Ji Heng at 34% and the companion at 47%.
const snowEntry = { x: 19, y: 88 };
/** Conservative foreground foot positions. No raw hotspot/sky coordinates or world time. */
export function foundationApproachPoint(location:Destination,object:string):Point {
 const local:Record<string,Point>={'zhou-practice':{x:60,y:87},'freight-boatman':{x:frontierBoatmanFoot.x+10,y:frontierBoatmanFoot.y},'sect-handover':{x:51,y:86},'well-marks':{x:69,y:86},'foreign-ledger':{x:54,y:86},'home-letter':{x:63,y:88}};
 if(local[object])return {...local[object]};
 if(location==='home' && object==='encounter')return {x:62,y:88};
 if(location==='snow' && object==='encounter')return {x:45,y:87};
 if(object==='snow-marrow')return {x:76,y:86};
 if(object==='snow-jiheng' || (location==='snow' && object==='prepare'))return {...snowEntry};
 if(object==='spring-appointment')return {x:location==='estate'?29:location==='snow'?80:44,y:87};
 if(object==='snow-wenheng')return {x:82,y:89};
 if(location==='frontier' && object==='frontier-anchor')return {x:82,y:88};
 // Keep the player between the ledger keeper and the stream at the old medicine beds.
 if(location==='estate' && (object==='revisit' || object==='estate-life'))return {x:62,y:85};
 if(object==='estate-waterline')return {x:61,y:85};
 if(object==='snow-windline')return {x:11,y:88};
 if(object==='estate-channel')return {x:49,y:85};
 if(object==='rank-gift')return {x:37,y:87};
 if(object==='inn-cross')return {x:18,y:85};
 if(object==='inn-trace')return {x:53,y:87};
 if(object==='ferry-kin')return {x:11,y:90};
 if(object==='ferry-records')return {x:77,y:88};
 if(object==='well-entry')return { ...wellSideFoot };
 if(object==='camp-witness')return {x:57,y:87};
 if(object==='flight-lesson')return {x:84,y:86};
 if(object==='closure')return {x:36,y:88};
 if(object==='prepare')return {x:24,y:88};
 // The estate's water channel occupies the right foreground; its path leaves to the left.
 if(object==='exit')return location==='estate'?{x:10,y:86}:{x:82,y:88};
 if(object==='road')return location==='estate'?{x:18,y:86}:{x:64,y:88};
 if(object==='pact')return {x:52,y:88};
 return {x:foundationSpeakerFoot.x-9,y:foundationSpeakerFoot.y};
}

/** Arrival feet follow the route direction; closing a map without moving does not reset feet. */
export function foundationArrivalPoint(from:Destination,to:Destination):Point {
 const east:Record<Destination,number>={home:0,ferry:1,inn:2,snow:3,estate:4,frontier:5};
 if(to==='snow' && east[from]<=east[to])return {...snowEntry};
 if(to==='estate')return {x:18,y:86};
 if(from==='home' && to==='home')return {x:13,y:88};
 if(from==='home' && to==='ferry')return {x:16,y:88};
 return {x:east[from]>east[to]?82:24,y:88};
}
