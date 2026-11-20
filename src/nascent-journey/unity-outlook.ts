import type { State } from "../world";
import { artifactReady } from "../equipment/control";
import { spiritReadiness } from "../spirit";
import { worksTerms } from "./works-state";

export function unityOutlook(s: State) {
  const j = s.nascentJourney;
  if (s.realm !== 3 || j.growth.cultivation < 1800 || !j.works.complete || j.works.plan === "none") return null;
  const terms = worksTerms(j.works.plan);
  const spirit = spiritReadiness(s);
  return {
    method: terms.name,
    trial: j.fullWorks.phase === 3 ? ({ lamp:"撤去神念之后，庄头与末畦均已过水。", locks:"两岸船班已经自行按新水窗过闸。", beacon:"主标熄灭后，你已沿备用标走完全程。" }[j.works.plan]) : j.works.plan === "lamp" ? "两段活脉已分别续通。尚待在整条主脉上复测承压。" :
      j.works.plan === "locks" ? "两只空舟的小闸水窗已经测定。尚待让实际船队接手。" :
      "主标撤去后曾靠备用标收回信物。尚待亲身逆着错位星图归来。",
    returnRoute: j.voyage.bank === "ridge" ? "青嶂背水湾" : "药乡旧堤",
    ward: artifactReady(s, "spiritPearl") ? "已炼化定神珠" : spirit.resistance ? "已练成护神之法" : "尚缺已炼成的护婴手段",
    sense: spirit.effectiveSense,
    foundation: s.foundation,
  };
}
