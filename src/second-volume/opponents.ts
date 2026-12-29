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
  pulse: foe("回脉劫", 175, 25, 2, "array"),
  flow: foe("长风归流", 214, 30, 2, "array", 51),
};
export type Enemy = keyof typeof opponents;
