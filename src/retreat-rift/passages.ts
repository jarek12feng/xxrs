import {
  oldRoad,
  roadInfo,
  roadReward,
  isOldRoad,
  type OldRoad,
} from "./old-roads";
import { practicedTools } from "../equipment/victory-arts";
import { formatStones } from "../economy/stones";
import { realmFactor } from "../economy/realm";
import { combatTools } from "../equipment";
import { techniqueCombatProfile } from "../techniques";
import type { State } from "../world";
import type { Run } from "./encounter";

const routes = {
  cutVein: {
    tool: "tideBlade",
    kind: 0,
    name: "潮纹剑 · 剖开晶脉",
    prize: "晶砂换灵石",
  },
  stillPool: {
    tool: "tideSeal",
    kind: 1,
    name: "镇潮印 · 定水寻根",
    prize: "新芽添三株本境灵材",
  },
  traceEcho: {
    tool: "spiritPearl",
    kind: 2,
    name: "定神珠 · 循影采露",
    prize: "药囊添两株本境灵材",
  },
} as const;
export type Passage = keyof typeof routes | OldRoad;
export function isPassage(step: string): step is Passage {
  return Object.hasOwn(routes, step) || isOldRoad(step);
}
export function passageKind(path: string[]) {
  const key = path.find(isPassage);
  return key && !isOldRoad(key) ? routes[key].kind : undefined;
}
export function passages(s: State, r: Run) {
  if (
    s.realm < 2 ||
    r.layer ||
    r.outcome !== "win" ||
    s.rift?.phase !== "active" ||
    (s.rift.rules ?? 0) < 10
  )
    return [];
  const { main, mainActive } = techniqueCombatProfile(s);
  if (!mainActive || !main) return [];
  const tools = combatTools(s);
  const ordinary = (Object.keys(routes) as (keyof typeof routes)[])
    .filter((key) => tools.includes(routes[key].tool))
    .map((key) => {
      const route = routes[key];
      const max = r.battle.maxHp!;
      const toll = key === "cutVein" ? Math.ceil(max / 5) : 0;
      const heal =
        main === "spring"
          ? Math.min(max - r.battle.hp, Math.floor(max / 5))
          : 0;
      const sap = main === "spring" ? Math.floor(max / 5) - heal : 0;
      const cut = (key === "cutVein" ? 2 : 0) + (main === "blade" ? 1 : 0);
      const turns =
        (key === "cutVein" ? 5 : key === "stillPool" ? 4 : 3) +
        (main === "breath" ? 1 : 0);
      const approach =
        main === "blade"
          ? "听松破壁，另削敌势一成"
          : main === "spring"
            ? "长春续脉" +
              (heal ? "，回气 " + heal : "") +
              (sap ? "，余息护体 " + sap : "")
            : "归元缓流，多留一合";
      const risk =
        key === "cutVein"
          ? "耗气 " + toll + "，先削敌势两成"
          : key === "stillPool"
            ? "潮衣卸一次失手"
            : "药露另增" +
              (s.realm === 3 ? "婴元" : "丹元") +
              " " +
              4 * s.realm;
      return {
        key: key as Passage,
        history: "",
        name: route.name as string,
        heal,
        sap,
        toll,
        cut,
        turns,
        approach,
        risk,
        prize:
          key === "cutVein"
            ? "晶砂添灵石 " +
              formatStones(6 * realmFactor(s.realm === 3 ? 3 : 2))
            : route.prize,
        blocked: r.battle.hp + heal <= toll,
      };
    });
  const known = practicedTools(s);
  const extra: typeof ordinary = [];
  if (known?.length)
    for (const base of ordinary) {
      if (isOldRoad(base.key)) continue;
      const tool = routes[base.key].tool;
      if (!known.includes(tool)) continue;
      const key = oldRoad(s, tool);
      if (!key) continue;
      const quest = roadInfo(key);
      const toll = Math.ceil((r.battle.maxHp! * quest.cost) / 100);
      extra.push({
        ...base,
        key,
        name: quest.name,
        history: quest.scene,
        toll,
        cut: main === "blade" ? 1 : 0,
        turns: quest.turns + (main === "breath" ? 1 : 0),
        risk: "耗气 " + toll + " · " + quest.goal,
        prize: roadReward(key, s.realm).prize,
        blocked: r.battle.hp + base.heal <= toll,
      });
    }
  return [...ordinary, ...extra];
}
