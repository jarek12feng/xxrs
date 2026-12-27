import { style } from "./rival-style";

// The two mountain trials use a sabre, including when the opponent turns a
// previous attack back on the player. The common blade school names a sword.
function sabre(data: Parameters<typeof style>[0]) {
  const opponent = style(data);
  for (const skill of opponent.skills) {
    skill.name = skill.name.replaceAll("剑", "刀");
    if (skill.sign) skill.sign = skill.sign.replaceAll("剑", "刀");
  }
  opponent.artifact.hint = opponent.artifact.hint.replaceAll("剑", "刀");
  return { ...opponent, focusName: "刀势" };
}

export const arenaStyles = {
  巩砚: style({
    technique: "磐石守势", treasure: "护辙铁腕", motion: "mountain", color: "#ffcd83",
    school: "body", temper: "careful", mana: 4, focus: 2,
    opening: "横臂守辙", gather: "沉肩扎马", finisher: "跨辙撞山", preferred: "strike", close: true,
  }),
  裴逐风: style({
    technique: "疾剑连攻", treasure: "追风剑穗", motion: "swallow", color: "#9bffdb",
    school: "blade", temper: "bold", mana: 5, focus: 1,
    opening: "疾步探锋", gather: "迎风引剑", finisher: "逐风连剑", preferred: "guard", close: true,
  }),
  压境邱星罗: style({
    technique: "流光阵步", treasure: "双星阵石", motion: "stars", color: "#b9cfff",
    school: "array", temper: "patient", mana: 5, focus: 2,
    opening: "双星照影", gather: "挪星换步", finisher: "流光合阵", preferred: "discern",
  }),
  试招刀客: sabre({
    technique: "绕桩刀法", treasure: "铜背刀", motion: "cleave", color: "#ffb071",
    school: "blade", temper: "patient", mana: 4, focus: 2,
    opening: "贴桩扫叶", gather: "绕桩藏锋", finisher: "裂木斩", preferred: "guard", close: true,
  }),
  守帖刀客: sabre({
    technique: "叠影刀诀", treasure: "照影铜环", motion: "twin", color: "#ffd696",
    school: "blade", temper: "bold", mana: 6, focus: 2,
    opening: "伏身扫雪", gather: "一刀两影", finisher: "双影劈山", preferred: "guard", close: true,
  }),
} as const;
