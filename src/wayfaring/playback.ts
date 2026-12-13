import { travelSpeeds } from './geography';
/** Full-route presentation time only. PathTraveler applies the remaining progress. */
export function travelPlaybackDuration(distance:number, mode:'walk'|'land'|'flight'|'sail', realm:number) {
  const safeDistance=Number.isFinite(distance)?Math.max(0,distance):0;
  // Both map views use the same 3–5 second walk, including long inland roads.
  if (mode === 'walk' || mode === 'land')
    return Math.min(5000, Math.round(3000 + 250 * Math.log2(1 + safeDistance / 20)));
  const speed = mode==='flight' ? (realm>=2 ? travelSpeeds.goldenFlight : travelSpeeds.foundationFlight) : 9000;
  const ratio=speed/travelSpeeds.land;
  return Math.round(Math.min(18,4+1.5*Math.log2(1+safeDistance/(20*ratio)))*1000);
}

/** Nearby opening paths have no calendar charge. Keep the return leg brief too. */
export function openingWalkDuration(distance: number) {
  return Math.min(2200, 1050 + distance * 35);
}
