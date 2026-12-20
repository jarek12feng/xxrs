import { travelSpeeds } from './geography';
/** Full-route presentation time only. PathTraveler applies the remaining progress. */
export function travelPlaybackDuration(distance:number, mode:'walk'|'land'|'flight'|'sail', realm:number) {
  const safeDistance=Number.isFinite(distance)?Math.max(0,distance):0;
  const speed = mode==='flight' ? (realm>=2 ? travelSpeeds.goldenFlight : travelSpeeds.foundationFlight)
    : mode==='sail' ? 9000 : travelSpeeds.land;
  const ratio=speed/travelSpeeds.land;
  return Math.round(Math.min(18,4+1.5*Math.log2(1+safeDistance/(20*ratio)))*1000);
}
