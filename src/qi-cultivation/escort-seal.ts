import type { State } from "../world";
import { crossedSeal } from "./relic-seal";

// Recall a current the player actually handled. No equipment check here:
// the stone case is opened by hand, even if the original relic was put away.
export function escortSeal(s: State) {
  const { work, relic } = s.qiJourney.cultivation;
  const { arrayApproach, cleared } = s.expedition;
  if (s.pending?.kind !== "relic" || relic || !work || !crossedSeal(work) || cleared < 2) return;
  if (arrayApproach === "sever") return {
    name: "青嶂截涌 · 连破余封",
    hint: "循断纹直开丹匣，阵压 +2、灵息 −5",
    error: work.pressure >= 3 ? "阵压过高，先疏导至 2 以下" : work.vigor <= 5 ? "截涌须留有 6 点灵息" : "",
    progress: 6, pressure: work.pressure + 2, vigor: work.vigor - 5,
    result: "你并指作剑，照青嶂石阶上那两剑，一挑一截。后一道纹光还没合拢，指尖已抵到匣底。",
  };
  if (arrayApproach === "return") return {
    name: "青嶂回流 · 借压还息",
    hint: "疏至第四重，卸尽阵压，每重返一点灵息，上限 12",
    error: work.pressure ? "" : "阵压已空，无回水可借",
    progress: 4, pressure: 0, vigor: Math.min(12, work.vigor + work.pressure),
    result: "你虚拢五指，照青嶂瓶口接水的角度转腕。交纹在掌下散开，压在匣上的灵息沿腕脉流回。",
  };
}
