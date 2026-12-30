import { combatUnit } from "../combat";
import { peerRealm } from "../second-volume/peer-realm";
import type { State } from "../world";

// 固定阵势与争魁者有自己的修为。远行、拍卖等可跨期争夺的对手按其配置定阶。
const golden: Record<string, number> = {
  chase: 0,
  blood: 0,
  crab: 0,
  shell: 0,
  contest: 1,
  champion: 2,
  wake: 2,
  ambush: 1,
  mirror: 1,
  bell: 1,
  he: 2,
  dew: 2,
  pool: 2,
  seals: 2,
  test: 3,
  another: 3,
  storm1: 3,
  storm2: 3,
  storm3: 3,
};
const nascent: Record<string, number> = {
  twin: 3,
  north: 0,
  rematch: 0,
  star: 0,
  raceMap: 0,
  domain: 1,
  marrow: 1,
  fourth: 2,
  stone: 2,
  testSky: 2,
  split: 3,
  protect: 3,
  mark: 3,
};

export function opposition(s: State, id: string, name: string, vigor: number) {
  if (s.realm === 2)
    return {
      realm: 2 as const,
      stage:
        golden[id] ?? (vigor < 330 ? 0 : vigor < 470 ? 1 : vigor < 560 ? 2 : 3),
    };
  // 斗剑取本人境界，合阵、争夺灵地等仍取场上的招势。旧档已交锋者沿用开战单位。
  const opened = s.high?.duel;
  if (
    ["north", "rematch", "marrow"].includes(id) &&
    ["贺崇", "阮芷"].includes(name) &&
    peerRealm(s, name) === "金丹" &&
    !(opened?.source === id && opened.enemyScale === combatUnit(3))
  )
    return { realm: 2 as const, stage: 3 };
  return {
    realm: 3 as const,
    stage:
      nascent[id] ?? (vigor < 610 ? 0 : vigor < 680 ? 1 : vigor < 761 ? 2 : 3),
  };
}
