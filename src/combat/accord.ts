import type { ArtContext, CombatArt } from "./arts";

export type AccordTool = "tideBlade" | "tideSeal" | "spiritPearl";
export function accordTool(id: string): AccordTool | undefined {
  return id === "sealAnchor"
    ? "tideSeal"
    : id === "pearlReflect"
      ? "spiritPearl"
      : id === "tideCut"
        ? "tideBlade"
        : undefined;
}
export function practicedOpening(c: ArtContext, id: CombatArt) {
  const tool = accordTool(id);
  return !!(
    c.mainActive &&
    c.flow === "open" &&
    c.cadence === "" &&
    tool &&
    c.tools.includes(tool) &&
    c.practiced?.includes(tool)
  );
}
export function followThrough(c: ArtContext, id: CombatArt) {
  // Only one intervening basic stance can hold the opening.
  const steps = c.cadence?.split(".");
  if (
    !steps ||
    steps.length > 2 ||
    (steps.length === 2 && !["guard", "strike", "discern"].includes(steps[1]!))
  )
    return;
  const tool = accordTool(steps[0]!);
  if (
    !c.mainActive ||
    !c.flow ||
    !tool ||
    !c.tools.includes(tool) ||
    !c.practiced?.includes(tool)
  )
    return;
  if (c.main === "blade" && id === "swordRush")
    return { name: "回锋穿隙", hint: "借器势追剑，破招再进一剑，失手多受反震" };
  if (c.main === "spring" && id === "springBind")
    return { name: "借木还春", hint: "耗草一株，破招时以根须回气，余力缚敌" };
  if (c.main === "breath" && id === "qiWave")
    return { name: "器中藏息", hint: "借器中余息直接出刃，失手时收刃，攻势与来劲减半" };
}

// A correctly read first basic can link immediately. Later links need
// two different basics. An art consumes the preparation even on a miss.
export function accord(c: ArtContext, id: CombatArt) {
  const tool = accordTool(id);
  if (tool && practicedOpening(c, id)) return accordRecipe(c.main, tool);
  const early = c.flow === "primed";
  const pair = c.cadence?.split(".").slice(-2);
  if (
    !c.mainActive ||
    pair?.length !== (early ? 1 : 2) ||
    pair[0] === pair[1] ||
    !pair.every((id) => ["strike", "guard", "discern"].includes(id))
  )
    return;
  if (!tool || !c.tools.includes(tool)) return;
  return accordRecipe(c.main, tool);
}
export function accordRecipe(
  main: string | null,
  tool: "tideBlade" | "tideSeal" | "spiritPearl",
) {
  const sword = tool === "tideBlade",
    seal = tool === "tideSeal";
  switch (main) {
    case "blade":
      return sword
        ? { name: "舍身截浪", hint: "破招时以身迎锋，强攻收尾", kind: "rush" }
        : seal
          ? {
              name: "藏剑印",
              hint: "破招时借来力反刺，来势越重越好",
              kind: "riposte",
            }
          : {
              name: "珠光点穴",
              hint: "破招时追击余势不足半数的对手",
              kind: "finish",
            };
    case "spring":
      return sword
        ? {
            name: "引血归根",
            hint: "破招时以削势回气，宜负伤出剑",
            kind: "drain",
          }
        : seal
          ? {
              name: "盘根护脉",
              hint: "破招时卸力，气势不逾一半再回气",
              kind: "root",
            }
          : {
              name: "甘霖照影",
              hint: "破招时分出攻势回气，余力化锋",
              kind: "rain",
            };
    case "breath":
      return sword
        ? { name: "虚刃渡潮", hint: "失手时弃锋卸去半数来劲", kind: "feint" }
        : seal
          ? {
              name: "归息卸潮",
              hint: "折去部分攻势，失手也能卸力",
              kind: "ward",
            }
          : {
              name: "移影还真",
              hint: "破招返劲，来劲太弱则以真气补足",
              kind: "mirror",
            };
  }
}

export function accordExchange(
  link: NonNullable<ReturnType<typeof accord>>,
  correct: boolean,
  hp: number,
  max: number,
  enemy: number,
  maxEnemy: number,
  damage: number,
  incoming: number,
) {
  let heal = 0;
  if (!correct && link.kind !== "ward" && link.kind !== "feint") return;
  switch (link.kind) {
    case "rush":
      damage += 32;
      incoming += 12;
      break;
    case "riposte":
      damage += 8 + Math.min(24, Math.floor(incoming * 0.75));
      break;
    case "finish":
      damage += enemy <= maxEnemy / 2 ? 32 : 5;
      break;
    case "drain":
      heal = Math.min(22, Math.floor(Math.min(damage, enemy) / 5));
      break;
    case "root":
      incoming = Math.max(0, incoming - 12);
      if (hp <= max / 2) heal = 16;
      break;
    case "rain":
      heal = Math.min(20, max - hp);
      damage = Math.max(1, damage + Math.floor((20 - heal) * 0.8) - heal);
      break;
    case "feint":
      if (correct) return;
      damage = Math.ceil(damage / 2);
      incoming = Math.ceil(incoming / 2);
      break;
    case "ward":
      damage = Math.ceil(damage * 0.75);
      incoming = Math.max(0, incoming - 24);
      break;
    case "mirror": {
      const reflected = Math.min(22, Math.floor(incoming * 0.6));
      damage += Math.max(8, reflected);
      incoming -= reflected;
      break;
    }
  }
  return { damage, incoming, heal, note: link.name + "。" };
}
