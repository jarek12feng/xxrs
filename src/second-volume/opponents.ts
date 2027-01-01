function foe(
  name: string,
  hp: number,
  attack: number,
  stage = 0,
  kind: "human" | "beast" | "array" = "human",
  veil = 30,
) {
  return { name, hp, attack, stage, kind, veil, realm: 1 as const };
}
export const opponents = {
  west: foe("残损护山阵", 155, 24, 1, "array"),
  cliff: foe("落剑残意", 132, 22, 0, "array"),
  root: foe("玄鳞螈", 122, 21, 0, "beast"),
  wind: foe("回风阵", 135, 21, 0, "array"),
  well: foe("沉井水镜", 116, 18, 0, "array", 15),
  trial: foe("试法阵", 139, 21, 0, "array"),
  gate: foe("祝庭", 141, 21),
  fire: foe("吞毒炉蟾", 146, 23, 0, "beast", 45),
  estate: foe("玄鳞螈", 172, 25, 1, "beast", 42),
  snow: foe("霜角鹿", 182, 26, 1, "beast", 45),
  frontier: foe("踏罡彪", 173, 25, 1, "beast", 43),
  seal: foe("照玄阵眼", 175, 25, 1, "array"),
  he: foe("贺崇", 172, 25, 1, "human", 55),
  escape: foe("逆流", 182, 28, 1, "array", 40),
  gateflow: foe("执锚鼍将", 184, 27, 2, "beast", 35),
  moon: foe("衔月灵虺", 219, 31, 2, "beast", 50),
  guard: foe("罗砺", 166, 24, 2),
  qin: foe("秦照晚", 192, 27, 2, "human", 55),
  pei: foe("裴逐风", 175, 24, 2, "human", 55),
  ye: foe("叶照", 192, 27, 2, "human", 50),
  su: foe("苏婉宁", 205, 28, 2, "human", 60),
  final: foe("贺崇", 210, 29, 2, "human", 60),
  wood: foe("木鹿禁", 183, 28, 2, "array", 43),
  pulse: foe("回脉劫", 201, 30, 2, "array"),
  flow: foe("长风归流", 214, 30, 2, "array", 51),
};
export type Enemy = keyof typeof opponents;

// 论道、夺简、追讨火种会遇见同一人。开场随这次交手的缘由走。
export function openingLine(key: Enemy, action: string) {
  switch (key) {
    case "gate": return "祝庭五指合拢，江面只剩一道窄缝。朱印正往你手里的阵图上落。";
    case "wind": return action === "turnWind"
      ? "回风卷住闻岑一行。你将阵心倒转，风口顿时移到自己身前。"
      : "回风涧里，两股灵气在旗脚撞作一处。你将灵力探进风眼，试着接过这道回流。";
    case "seal": return "石门内透出玉简的微光。你一触阵眼，满室的水便朝门外倒卷。";
    case "he": return action === "steal"
      ? "叶照还在验阵。你刚探向玉简，贺崇的左手剑已压住你的衣袖。"
      : "贺崇受伤的右腕又渗出血来。两道剑气在护脉玉简前撞在一起。";
    case "escape": return "出口就在几步之外。脚下一滑，逆流已拖着你往内室退去。";
    case "guard": return action === "reclaimFire"
      ? "罗砺将火葫芦往台沿一放。“接住我的飞刀，分你一缕火种！”"
      : "罗砺脚下两柄飞刀分向台角。“这一席，我可要争一争。”";
    case "qin": return "秦照晚刀锋一转，听雪映出榜上两人的名字。“这回，看谁先上去。”";
    case "pei": return "裴逐风把剑鞘留在台下。“咱们俩，总得有一个去争头名。来！”";
    case "ye": return "台上阵钉一声接一声。叶照往榜首一指。“想坐那一席，还得先过我这一阵。”";
    case "su": return "苏婉宁向盛着芝心的玉盘看了一眼。两道灵光在台心相抵，谁也不肯先撤。";
    case "final": return action === "spar"
      ? "贺崇右腕一抖，剑锋转回。“这一脉续好之后，还没请你试过。”"
      : "贺崇一剑划开台上云雾。石榜最上头，择宝人的名字还空着。";
    case "pulse": return action === "medicine"
      ? "药气护住经脉，三股灵流却在同一处打结。你循着刺痛，将它们逐一引开。"
      : "三道水纹在眼前交错。你循着疼处沉下心神，摸到了逆行的那股灵流。";
    case "flow": return "长风卷起一地落叶。三股灵流在丹田相撞，只差最后一转便能合流。";
  }
}
