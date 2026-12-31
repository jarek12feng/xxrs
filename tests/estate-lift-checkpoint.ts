import { createGame } from "../src/core";
import type { StoneAction } from "../src/qi-journey/breath-stone";
import type { FloodAction } from "../src/qi-journey/high-water";
import { foundationStep } from "../tools/foundation-playthrough";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { foundationStart } from "../tools/mist-checkpoint";
import { growthQuote } from "../src/foundation-journey/growth";

// A fresh character, including the actual flood and Wen Heng's letter.
export function estateLiftCheckpoint(action: StoneAction | FloodAction | "missed") {
  let p = journeyPlayer(createGame("闻溪", "wood", 42, "insightful", "female"));
  const until = (done: () => boolean, wait = false) => {
    for (let i=0; !done(); i++) {
      if (i>600) throw Error("Stopped at "+p.state.month+" "+p.state.adventure.road.stage);
      p.send(wait && !p.state.pending ? {type:"advance",activity:"work",months:1} : foundationStep(p.state));
    }
  };
  until(()=>p.state.qiJourney.cultivation.middle);
  const later = action==="stone:clay" || action==="missed";
  until(()=>p.state.month >= (later ? 114 : 96) && !p.state.pending,true);
  if(action!=="missed")p.send({type:"qiJourney",action});
  p.send({type:"supplies"});
  until(()=>p.state.journey.settled);
  until(()=>p.state.month >= 450 && !p.state.pending,true);
  p = journeyPlayer(foundationStart(p.state));
  if(!p.state.adventure.road.surveyed)throw Error("pass "+JSON.stringify(p.state.adventure.road));
  p.act({kind:"travel",destination:"ferry"});
  p.fight("well");
  p.act({kind:"inherit",technique:"spring"});
  p.fight("exit");
  p.act({kind:"ferryOutcome",outcome:"escort"});
  p.cultivate(240);
  p.act({kind:"travel",destination:"estate"});
  const service = {kind:"routePrepare",route:"estate",method:"service"} as const;
  const price = growthQuote(p.state, service).stones;
  while (p.state.stones < price) {
    const before = p.state.stones;
    p.send({ type:"advance", activity:"work", months:1 });
    if (p.state.stones <= before) throw Error("药庄整备筹资中断");
  }
  p.act(service);
  if (!p.state.foundationJourney.growth.routes.estate.prepared) throw Error("药庄整备未完成");
  return p.state;
}
