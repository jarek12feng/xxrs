import type { Finding } from "./signs";

// A failed experiment changes only the player's view of the object.
// No time, intent, or permanent trace until the existing discovery succeeds.
type Observation = { tryFirst: boolean; experiment: string; response: string };
export const observations: Partial<Record<Finding, Observation>> = {
  wakeShard: {
    tryFirst: true,
    experiment: "捏住翎管，逆流提起",
    response: "翎管从指缝里滑了出去。两股水绕着指尖转，正中却静得照得见人影。",
  },
  seedShell: {
    tryFirst: false,
    experiment: "把草籽移近炉火",
    response: "裂口缩紧了。你把它移回碗边，种皮朝那半滴药汁翘了起来。",
  },
  splitCone: {
    tryFirst: true,
    experiment: "迎风折枝，循着风口找刃痕",
    response: "风只吹落几根松针。断口在掌中贴合时，枝背却弹了一下，指腹多了一道白印。",
  },
  scaleDew: {
    tryFirst: false,
    experiment: "抚平折痕，让水流过去",
    response: "纸已铺平，水滴还停在原处。翎尖一低，水面便凹下去一点。",
  },
  basketPin: {
    tryFirst: true,
    experiment: "捻住弯处，慢慢扳直",
    response: "签子绷直了，篾片却纹丝不动。手一松，签尾嗡地打在了篓沿上。",
  },
  wickBud: {
    tryFirst: false,
    experiment: "拨开嫩叶，向火光看",
    response: "叶背冷得挂着露。指节碰到灰下的细根，倒叫它烫了一下。",
  },
};
