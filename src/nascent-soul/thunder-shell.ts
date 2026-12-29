import type { TurnExchange } from "../combat";
import type { State } from "../world";
import { maxThunderVigor, type ThunderBattle } from "./thunder-state";

const forms = {
  spring: { name: "重塑道体", effect: "本场气势上限增五成并回满" },
  blade: { name: "借雷斩劫", effect: "反斩整重劫雷，气势至少回到五成" },
  breath: { name: "移雷回溯", effect: "气势至少回到八成，余雷从本重首合重来，已削雷势不复" },
  plain: { name: "碎蜕护身", effect: "回满气势" },
};

function shellForm(s: State) {
  const form = s.daoLineage?.form;
  return form && form === s.journey.main ? form : "plain";
}

export function thunderShellBenefit(s: State) {
  const { name, effect } = forms[shellForm(s)];
  return `避雷蜕 · ${name}，挡下首次致命雷击，${effect}`;
}

export function shellName(s: State) {
  return forms[shellForm(s)].name;
}

export function hasThunderShell(s: State) {
  const find = s.fieldPractice?.golden;
  return (find?.choice === "seek" && !find.spent) || (!!s.high?.marks.includes("tradedShell")&&!s.high.marks.includes("brokenShell"));
}

// Older schemas may not carry either a ready or a spent ward.
export function hasLifeWard(s: State) {
  return Object.hasOwn(s.nascentSoul?.thunder ?? {}, "lifeWard");
}

export function activeLifeWard(s: State) {
  const ward = s.nascentSoul.thunder.lifeWard;
  return !!ward && ward.spentAt === undefined;
}

export interface ShellEffect {
  shell?: true;
  lifeWard?: true;
  newMaxHp?: number;
  restart?: true;
}

// The stance or seal has already settled its herb cost and might itself have
// prevented death. Only the remaining lethal simultaneous hit breaks the shell.
export function rescueWithShell<T extends TurnExchange & { note: string }>(
  s: State,
  b: ThunderBattle,
  quote: T,
): T & ShellEffect {
  if (b.kind !== "tribulation" || b.ruleset !== 3 ||
      quote.incoming < b.hp + quote.healing) return quote;
  if (!hasThunderShell(s))
    return activeLifeWard(s) ? { ...quote, lifeWard: true } : quote;

  const hit = { ...quote, shell: true as const, incoming: 0 };
  const unit = b.combatScale ?? 1;
  const portion = (tenths: number) => Math.ceil(b.maxHp * tenths / (10 * unit)) * unit;
  const restore = (tenths: number) => Math.max(0, Math.min(b.maxHp, portion(tenths)) - b.hp);
  switch (shellForm(s)) {
    case "spring": {
      const newMaxHp = Math.min(maxThunderVigor(unit), portion(15));
      return {
        ...hit,
        newMaxHp,
        healing: newMaxHp - b.hp,
        note: `避雷蜕裂开，青根沿断脉重塑道体。本场气势上限升至${newMaxHp}，气势复满。`,
      };
    }
    case "blade":
      return {
        ...hit,
        damage: b.enemy,
        healing: restore(5),
        note: "避雷蜕一碎，剑锋借雷倒卷，斩尽这一重劫云。",
      };
    case "breath": {
      const restart = quote.damage < b.enemy;
      return {
        ...hit,
        ...(restart ? { restart: true as const } : {}),
        healing: restore(8),
        note: "避雷蜕替你受了落雷。" + (restart
          ? "余雷沿旧路回溯，已削雷势不复。从本重第一合重新接雷。"
          : "最后一道电光随空蜕一同散去。"),
      };
    }
    case "plain":
      return {
        ...hit,
        healing: b.maxHp - b.hp,
        note: "避雷蜕迎雷碎尽，暖流沿经脉涌回，气势复满。",
      };
  }
}
