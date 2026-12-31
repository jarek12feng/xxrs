import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { applyHeroine } from "../src/foundation-journey/heroine";

it.each([true,false])('meeting text respects whether guard was already learned: %s',known=>{
 const s=createCultivator('行旅','wood',42);s.herbs=5;
 s.journey.known=known?['guard']:[];
 applyHeroine(s,{kind:'meetHeroine',method:'supplies'});
 expect(s.journey.known.filter(x=>x==='guard')).toHaveLength(1);
 expect(s.foundationJourney.last.includes('习得护身诀')).toBe(!known);
 expect(s.herbs).toBe(1);
});
