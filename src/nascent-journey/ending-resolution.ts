import type { EndingState } from "./ending-state";

export function passesKnock(scores:number[]) {
  return scores.length === 3 && scores.every(score=>score>=55) && scores.reduce((a,b)=>a+b,0)>=210;
}
export function crossedGate(e:EndingState) {
  return passesKnock(e.rounds.map(r=>r.score)) && (!(e.snapshot?.tideWindow || e.snapshot?.projectAnchor) || e.rounds[2]?.operation !== 0);
}
export function choseToTeach(e: EndingState) {
  return !!e.snapshot?.returnToTeach && crossedGate(e);
}
