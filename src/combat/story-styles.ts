import { style, type Choice } from "./rival-style";

// Keep each weapon's vocabulary even for the shared counters and recovery moves.
function armed(data: Parameters<typeof style>[0], names: Partial<Record<Choice["tactic"], string>>) {
  const profile = style(data);
  for (const skill of profile.skills) {
    const name = names[skill.tactic];
    if (!name) continue;
    skill.name = name;
    if (skill.invoke) profile.artifact.hint = name + "时发动";
  }
  return profile;
}

const saber = {
  pierce: "刀尖破罡", counter: "翻腕回刀", disrupt: "截脉刀", rest: "横刀调息", desperate: "舍身一刀",
};
export const storyStyles = {
  俞枭: armed({
    technique: "逆水刀诀", treasure: "三纹逆水刀", motion: "cleave", color: "#ff997c",
    school: "body", temper: "fierce", mana: 6, focus: 3, preferred: "guard",
    opening: "挑水起刃", gather: "白线叠锋", finisher: "逆水三叠",
  }, { ...saber, desperate: "三纹燃尽", counter: "刀背截浪" }),
  韩砺舟: armed({
    technique: "伏潮刀法", treasure: "压浪铁镡", motion: "cleave", color: "#83e3ff",
    school: "body", temper: "fierce", mana: 6, focus: 2, preferred: "guard",
    opening: "横刀压浪", gather: "踏礁叠劲", finisher: "回浪断舟",
  }, saber),
  秦照晚: armed({
    technique: "逆水刀诀", treasure: "听雪", motion: "crescent", color: "#ffa87d",
    school: "body", temper: "patient", mana: 6, focus: 2, preferred: "guard",
    opening: "逆水撩刀", gather: "转腕藏锋", finisher: "断水分流",
  }, saber),
  伏弩客: armed({
    technique: "伏弩术", treasure: "连机袖弩", motion: "shuttle", color: "#f98083",
    school: "array", temper: "bold", mana: 5, focus: 2, preferred: "discern",
    opening: "红影潜沙", gather: "埋线扣弦", finisher: "连弩穿心",
  }, { pierce: "透骨钉", counter: "回身放弩", disrupt: "缚灵线", rest: "伏身上弦", desperate: "裂弦齐发" }),
  "秦照晚（生死战）": armed({
    technique: "听雪刀诀", treasure: "听雪", motion: "frost", color: "#ffd3d9",
    school: "body", temper: "bold", mana: 7, focus: 2, preferred: "discern",
    opening: "踏雪藏刀", gather: "卷雪催刃", finisher: "一线断雪",
  }, saber),
  守灯的后辈: armed({
    technique: "守灯剑式", treasure: "桃木剑", motion: "swallow", color: "#ffcf7f",
    school: "blade", temper: "careful", mana: 4, focus: 2, preferred: "discern",
    opening: "木剑挑灯", gather: "踏雪护灯", finisher: "一剑扫雪",
  }, { shelter: "横剑护灯", disrupt: "点腕" }),
  阮芷: style({
    technique: "照影剑诀", treasure: "双芯灯", motion: "twin", color: "#ffc997",
    school: "blade", temper: "patient", mana: 6, focus: 2, preferred: "guard",
    opening: "灯下藏锋", gather: "分影照水", finisher: "双影归一",
  }),
  "贺崇（第四舟）": style({
    technique: "截潮剑经", treasure: "沉月剑", motion: "rivers", color: "#93c6ff",
    school: "blade", temper: "bold", mana: 7, focus: 2, preferred: "guard",
    opening: "踏舟催潮", gather: "借流引月", finisher: "沉月截潮",
  }),
} as const;
