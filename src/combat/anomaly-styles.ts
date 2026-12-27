import { wild, type Creature } from "./creatures";
import { style, type Choice } from "./rival-style";

// Keep the site's tell and timing. A beast's instincts determine what a miss costs.
function instincts(
  creature: Creature,
  color: string,
  changes: Partial<Record<Choice["tactic"], Partial<Choice>>>,
): Creature {
  return { ...creature, color, skills: creature.skills.map(skill => ({ ...skill, ...changes[skill.tactic] })) };
}

export const anomalyStyles = {
  人面渊魈: instincts(wild("claw", "啼声探井", "百声摄魄", "三印齐鸣"), "#a5fbd7", {
    build: { name: "回声乱神", disrupt: true, sign: "井壁传来第二声啼叫，失手另损一点灵力。" },
  }),
  伏渊玄螈: instincts(wild("claw", "伏石探爪", "甩尾碎岩", "黑鳞"), "#ffc484", {
    counter: { name: "缩身敛鳞", block: 4, sign: "你连出两击，玄螈卷起硬鳞卸力。" },
  }),
  踏霜灵鹿: instincts(wild("horn", "踏霜试角", "裂冰穿岩", "冰甲"), "#c5efff", {
    pierce: { name: "冻足穿甲", power: 5, sign: "你连守两合，冰已封住脚踝，失手将受重击。" },
  }),
  吞潮玄螈: instincts(wild("surge", "吞海鼓腮", "倒卷沧溟", "潮囊"), "#60c7ff", {
    counter: { name: "借浪回身", block: 3, sign: "它借你的攻势卷起水墙，削弱这一击。" },
  }),
  逐浪灵虺: instincts(wild("coil", "逐浪探首", "白鳞绞杀", "逆鳞"), "#86ebce", {
    counter: { name: "缠腕绞脉", disrupt: true, sign: "灵虺顺势缠上手腕，失手另损一点灵力。" },
  }),
  霜角雷灵: instincts(wild("horn", "霜角引雷", "雷珠坠地", "角上雷珠"), "#c0baff", {
    disrupt: { name: "电芒封脉", power: 4, sign: "雷丝缠上气脉，失手另损一点灵力。" },
  }),
  劫海雷蛟: instincts(wild("coil", "雷鳞翻云", "万钧雷雨", "蛟丹"), "#ffd482", {
    finish: { power: 6, score: () => 116, sign: "凶性已满，雷蛟舍了追击，要引雷重创你。" },
  }),
  守砚墨螈: instincts(wild("surge", "衔玉泼墨", "墨海翻山", "青玉"), "#87e1c3", {
    counter: { name: "墨影追锋", power: 4, sign: "墨螈循着你上合的攻势追来，失手将受重击。" },
  }),
  旧器室守匣剑魄: style({
    school: "blade", temper: "patient", motion: "frost", color: "#a2f9db",
    technique: "悬剑守匣诀", treasure: "青火剑匣", mana: 6, focus: 3,
    opening: "三剑压匣", gather: "引火入锋", finisher: "三锋归一", preferred: "guard",
  }),
  试罡剑魄: style({
    school: "blade", temper: "bold", motion: "crescent", color: "#84cbff",
    technique: "潮罡剑诀", treasure: "凝潮剑环", mana: 6, focus: 2,
    opening: "潮锋试罡", gather: "回流养剑", finisher: "罡风裂潮", preferred: "guard",
  }),
} as const;
