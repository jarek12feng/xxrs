import {
  accordTool,
  accordRecipe,
  type BattleState,
  type AccordTool,
} from "../combat";
import type { State } from "../world";
import { artifactIds, artifactReady } from "./control";
import { combatTools } from "./effects";
import { techniqueCombatProfile } from "../techniques";

const schools = { blade: "听松剑经", spring: "长春诀", breath: "归元息" };
const origins = {
  journey: "金丹行旅",
  heaven: "元婴行旅",
  sea: "退潮遗迹",
  contest: "会谷斗法",
  vault: "归潮秘境",
  pool: "离照洞天",
  practice: "试雷台",
  storm: "三重天劫",
  rift: "修行异象",
};
export type VictoryArt = {
  main: keyof typeof schools;
  tool: AccordTool;
  origin: keyof typeof origins;
};

export function practicedTools(s: State) {
  if (s.version < 154 || (s.rift?.phase === "active" && (s.rift.rules ?? 0) < 12))
    return;
  const { main, mainActive } = techniqueCombatProfile(s);
  if (!mainActive || !main || !Object.hasOwn(schools, main)) return;
  return (s.victoryArts ?? [])
    .filter((v) => v.main === main)
    .map((v) => v.tool);
}

export function victoryArtText(v: VictoryArt) {
  return (
    origins[v.origin] +
    " · " +
    schools[v.main] +
    "「" +
    accordRecipe(v.main, v.tool)!.name +
    "」"
  );
}

export function newVictoryText(before: State, s: State) {
  const v = s.victoryArts?.at(-1);
  return v && s.victoryArts!.length > (before.victoryArts?.length ?? 0)
    ? victoryArtText(v) +
        "已练成。下次同法御此器，首合可合招，本门招可紧接或隔一式基础招。"
    : "";
}

// Only the first unlearnt combination in a victorious fight is retained.
// A rift is one wager, so only taking its spoils counts as victory.
export function learnVictoryArt(
  s: State,
  b: BattleState,
  origin: VictoryArt["origin"],
) {
  const tool = b.inscription;
  if (!tool || !b.flow || b.hp <= 0 || (b.enemy > 0 && origin !== "pool"))
    return;
  const learned = practicedTools(s);
  const main = s.journey.main;
  if (
    !learned ||
    learned.includes(tool) ||
    !combatTools(s).includes(tool) ||
    (main !== "blade" && main !== "spring" && main !== "breath")
  )
    return;
  (s.victoryArts ??= []).push({ main, tool, origin });
}

export function validVictoryArts(s: State, version: number) {
  const list = s.victoryArts;
  if (Object.hasOwn(s, "victoryArts")) {
    if (
      version < 154 ||
      s.realm < 2 ||
      !Array.isArray(list) ||
      !list.length ||
      list.length > 9
    )
      return false;
    const keys = new Set<string>();
    for (const v of list) {
      if (
        !v ||
        typeof v !== "object" ||
        Object.keys(v).length !== 3 ||
        typeof v.main !== "string" ||
        !Object.hasOwn(schools, v.main) ||
        !artifactIds.includes(v.tool) ||
        typeof v.origin !== "string" ||
        !Object.hasOwn(origins, v.origin) ||
        !artifactReady(s, v.tool)
      )
        return false;
      const key = v.main + "/" + v.tool;
      if (keys.has(key)) return false;
      keys.add(key);
      if (
        ((v.origin === "journey" || v.origin === "heaven") &&
          (version < 182 || !s.high?.wins || !s.outerSea?.cleared ||
           (v.origin === "heaven" && s.realm < 3))) ||
        (v.origin === "sea" && !s.outerSea?.cleared) ||
        (v.origin === "contest" && !s.conclave?.wins) ||
        (v.origin === "vault" && !s.conclave?.depth) ||
        (v.origin === "pool" && !s.lizhao?.outerCleared) ||
        (v.origin === "practice" && !s.nascentSoul?.thunder?.practiced) ||
        (v.origin === "storm" && s.realm < 3) ||
        (v.origin === "rift" && !s.rift)
      )
        return false;
    }
  }
  for (const b of [
    s.high?.duel,
    s.outerSea?.duel,
    s.conclave?.duel,
    s.lizhao?.duel,
    s.nascentSoul?.thunder?.battle,
  ]) {
    if (!b || !Object.hasOwn(b, "inscription")) continue;
    const tool = b.inscription;
    // Only the five latest actions are retained. A later wave shares the same wager.
    if (b.turn <= 5 && !("wave" in b && b.wave > 0)) {
      const actions = b.cadence?.split(".") ?? [];
      const basic = (id: string) => ["guard", "strike", "discern"].includes(id);
      if (
        !actions.some(
          (id, i) =>
            accordTool(id) === tool &&
            i > 0 &&
            basic(actions[i - 1]!) &&
            (i === 1 ||
              (basic(actions[i - 2]!) && actions[i - 1] !== actions[i - 2])),
        )
      )
        return false;
    }
    if (
      version < 154 ||
      !s.journey ||
      !Array.isArray(s.treasures?.artifacts) ||
      !Array.isArray(s.treasures?.equipped) ||
      !s.treasures?.owned ||
      !b.flow ||
      !tool ||
      !artifactIds.includes(tool) ||
      (b.turn < 2 && !("wave" in b && b.wave > 0)) ||
      !combatTools(s).includes(tool) ||
      practicedTools(s)?.includes(tool) !== false
    )
      return false;
  }
  return true;
}
