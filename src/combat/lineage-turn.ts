import type { ArtContext, CombatArt } from "./arts";

// Uses the last committed action and the same public tell as the art preview.
// A sword carried by another school grants the move, not the sword discipline.
export function lineageTurn(c: ArtContext, id: CombatArt) {
  if (!c.mainActive || !c.discipline) return;
  const { realm, rank } = c.discipline;
  const strength = rank + realm;
  if (
    c.main === "blade" &&
    id === "swordRush" &&
    !c.swordPursuit &&
    c.previous === "discern" &&
    c.tell === "strike"
  )
    return {
      name: ["点锋", "截脉", "丹剑破罡", "剑开界隙"][realm]!,
      hint: "辨准空门追剑，收剑前仍须承受反扑。",
      form: "blade",
      strength,
    } as const;
  if (
    c.main === "spring" &&
    id === "springBind" &&
    c.previous === "strike" &&
    c.terrain !== "frost" &&
    (c.tell === "guard" || c.exposedRoots)
  )
    return {
      name: ["盘根", "接脉", "丹火催生", "万木还春"][realm]!,
      hint: "击后借势扎根，耗一草。扛过来招才能回气。",
      form: "spring",
      strength,
    } as const;
  if (
    c.main === "breath" &&
    id === "qiWave" &&
    c.previous === "guard" &&
    c.tell === "discern"
  )
    return {
      name: ["照影", "隔空辨形", "丹光分影", "分念截流"][realm]!,
      hint: "守后循虚影分息，一缕挡住反震，一缕回击。",
      form: "breath",
      strength,
    } as const;
}
export function turnTechnique(
  c: ArtContext,
  id: CombatArt,
  damage: number,
  incoming: number,
  healing: number,
) {
  const turn = lineageTurn(c, id);
  if (!turn) return;
  const { strength, form, name } = turn;
  let text: string;
  if (form === "blade") {
    damage += Math.ceil(damage * (0.12 + strength * 0.04));
    incoming += 2;
    text = "剑尖穿过方才辨出的空门，收锋时露出肩背。";
  } else if (form === "spring") {
    // Ordinary hit/heal/defeat checks still own the actual recovery.
    healing += 4 + strength * 2;
    text = "上一击落处萌出青芽，沿藤送回药气。";
  } else {
    const caught = Math.min(
      Math.ceil(Math.max(0, incoming) * 0.6),
      4 + strength * 2,
    );
    incoming -= caught;
    damage += caught;
    text = caught ? "一念追影，一念引回袭来的余力。" : "虚影已散，无余力可借。";
  }
  return { name, damage, incoming, healing, note: "「" + name + "」" + text };
}
