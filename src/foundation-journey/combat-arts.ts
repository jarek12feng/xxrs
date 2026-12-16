import {
  combatArts,
  knownCombatArts,
  combatArtError,
  combatArtHint,
  type ArtContext,
  type CombatArt,
  type Move,
} from "../combat";
import { combatTools, getEquipment } from "../equipment";
import { techniqueCombatProfile } from "../techniques";
import type { State } from "../world";
import { retreatWindow, swordPursuit } from "./sword-pursuit";
import { frontierSurge } from "./frontier-current";
import { expectedMove } from "./tactics";

export function foundationArtContext(s: State): ArtContext | null {
  const d = s.foundationJourney.duel;
  if (!d || d.ruleset !== 2) return null;
  return {
    ...techniqueCombatProfile(s),
    support: s.journey.support,
    tools: combatTools(s),
    previous: d.effect,
    swordPursuit: swordPursuit(s),
    herbs: s.herbs,
    opponent:
      d.id.startsWith("rank") || d.id === "pactRival" || d.id === "exit"
        ? "human"
        : d.id === "deer" || d.id === "salamander" || d.id === "moon"
          ? "beast"
          : "array",
    tell: expectedMove(s),
    terrain: ["estate", "salamander", "moon"].includes(d.id)
      ? "wet"
      : ["snow", "deer"].includes(d.id)
        ? "frost"
        : "plain",
  };
}
export function foundationArtError(s: State, move: Move, art?: CombatArt) {
  if (!art)
    return ["guard", "strike", "discern"].includes(move) ? "" : "未知招式";
  const c = foundationArtContext(s);
  if (!c) return "本场沿用旧交锋规则";
  const error = combatArtError(c, art);
  return error || (combatArts[art].move !== move ? "招式与运功方式不符" : "");
}
export function foundationArts(s: State) {
  const c = foundationArtContext(s);
  return c
    ? knownCombatArts(c).map((id) => {
        const sources = c.tools
          .filter((tool) =>
            (
              ({
                swordRush: ["sword"],
                qiWave: [],
                springBind: [],
                windSnare: ["cord"],
                bellWard: ["bell"],
                mirrorRay: ["mirror"],
                vialStream: ["vial"],
                tideCut: ["tideBlade"],
                sealAnchor: ["tideSeal"],
                pearlReflect: ["spiritPearl"],
              })[id] as string[]
            ).includes(tool),
          )
          .map((tool) => getEquipment(tool).name);
        const method =
          c.mainActive &&
          (
            {
              swordRush: "blade",
              qiWave: "breath",
              springBind: "spring",
            } as Partial<Record<CombatArt, string>>
          )[id] === c.main;
        if (method)
          sources.unshift(
            c.main === "blade"
              ? "听松剑经"
              : c.main === "breath"
                ? "归元息"
                : "长春诀",
          );
        return {
          id,
          ...combatArts[id],
          hint: `${sources.join(" / ")} · ${id === "swordRush" && c.swordPursuit ? "可凭通达剑经或出战灵剑接住第二剑；追得太深也会露出空门" : combatArtHint(id,c.previous)}`,
          error: combatArtError(c, id),
        };
      })
    : [];
}
export function foundationArtTell(s: State) {
  const c = foundationArtContext(s);
  if (!c || retreatWindow(s) || frontierSurge(s)) return "";
  if (s.foundationJourney.duel?.id === "moon") return c.main === "spring" ? "潭水漫过石隙，青藤可借水攀鳞。" : "";
  const terrain =
    c.terrain === "wet"
      ? "水汽浸透泥地，草根间有水光。"
      : c.terrain === "frost"
        ? "霜层封住地面，枝梢一触便折。"
        : "";
  const tell =
    c.opponent === "human" && c.previous === "strike"
      ? "对手收腕盯住你的剑路，正等你再追。"
      : c.opponent === "array" && c.tell !== "strike"
        ? "阵路尚在闭合，无形灵流难以缚住。"
        : c.opponent === "beast"
          ? "它借四肢发力，身侧仍有腾挪余地。"
          : "";
  return [tell, terrain].filter(Boolean).join(" ");
}
