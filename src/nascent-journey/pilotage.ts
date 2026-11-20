import { nascentEvidenceCount } from "./growth";
import type { JourneyPlace, NascentJourney } from "./state";

export const pilotageSites = {
  makePilotLamp: ["ferry"],
  rootTow: ["trialBank"], queTow: ["trialBank"], followBackwater: ["trialBank"], raisePilotLamp: ["trialBank"],
} satisfies Record<string, JourneyPlace[]>;
export type PilotageMove = keyof typeof pilotageSites;

export const pilotageLabels: Record<PilotageMove, [string, string]> = {
  makePilotLamp: ["亲手扎一盏返航标灯", "船工留下旧篾骨和桐油纸。若空舟偏入回汊，可用这一盏灯引回一次。"],
  rootTow: ["循根须牵舟入湾", "药乡旧堤新根连着断潮山留种的母株，沿活脉能把绳头送到侧汊的船边。"],
  queTow: ["与阙行舟合索救舟", "阙行舟认得你分炉时的手势。他从湾口抛出另一根索，和你对收。"],
  followBackwater: ["循背水纹引舟", "青嶂的这条细流，贴岸往主槽送水；趁眼前的回涡转舵，无须候潮。"],
  raisePilotLamp: ["放出自制返航灯", "把唯一的油纸灯放进侧流，借灯影牵舟回到副标；灯过回汊就会熄灭。"],
};

export function pilotageError(j: NascentJourney, move: PilotageMove) {
  const t = j.voyage;
  switch (move) {
    case "makePilotLamp": {
      const proofs = nascentEvidenceCount(j);
      return proofs < 2 || j.growth.cultivation < 600 ? "待取得两处实证，为空舟备航。" :
        t.lamp !== "none" ? "这副篾骨已经扎过灯。" : t.launched ? "空舟已离岸。" : "";
    }
    case "rootTow": return !t.adrift ? "空舟还在主槽。" : t.bank !== "orchard" || j.valley.outcome !== "seed" ? "只有药乡旧堤连着你留种的活根。" : "";
    case "queTow": return !t.adrift ? "空舟还在主槽。" : j.furnace.outcome !== "shared" || j.valley.outcome !== "shared" ? "须曾与阙行舟分炉、分药，他才认得你传过来的两道手势。" : "";
    case "followBackwater": return !t.adrift ? "船仍在主槽。" : t.bank !== "ridge" ? "这条回流只在青嶂山脚。" : !t.backwater ? "尚未在青嶂辨过背水纹。" : "";
    case "raisePilotLamp": return !t.adrift ? "船仍在主槽。" : t.lamp !== "ready" ? "手里没有备好的返航灯。" : "";
  }
}

export function resolvePilotage(j: NascentJourney, move: PilotageMove) {
  const t = j.voyage;
  switch (move) {
    case "makePilotLamp":
      t.lamp = "ready";
      return "你削下旧篾骨的毛刺，糊好油纸，在灯脚系一粒古渡泥。渡工捻亮火芯又替你吹熄：“等你在那头看不见岸，再用它。”返航灯已收进行囊。";
    case "rootTow":
      t.adrift = false;
      return "神念沿堤下的新根一路伸进回汊。曾经留给药谷的母株还在行水，根末挑起的索头扣住船首，你在原地把舟牵回了主槽。";
    case "queTow":
      t.adrift = false;
      return "你翻腕，做了分炉时的手势。湾口的阙行舟立时收紧另一根索；两股力道错开一瞬，空舟便从回涡里摆过头来。";
    case "followBackwater":
      t.adrift = false;
      return "神念贴着逆行的浮叶送过一股细流，本体在副标前收索。空舟从芦丛后转出，正走在早先认过的那道桩影里。潮头还没过去。";
    case "raisePilotLamp":
      t.adrift = false;
      t.lamp = "spent";
      return "你把纸灯送入侧流，隔岸一缕神念守住那团暖光。船首从暗汊挪回副标，纸灯贴上乱石，最后一点火才灭。";
  }
}
