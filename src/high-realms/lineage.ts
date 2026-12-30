import type { Page } from "./page";
export const halls = {
  twinRiver: ["voices", "bridge"],
  heavenScale: ["balance", "maze", "solitaire"],
} as const;
export type Hall = keyof typeof halls;
export const isHall = (k: string): k is Hall => Object.hasOwn(halls, k);
export const lineageMarks = [
  "riverShared",
  "riverTaken",
  "riverLost",
  "scaleShared",
  "scaleTaken",
  "scaleLost",
];
export function hallDone(id: Hall, has: (x: string) => boolean) {
  return lineageMarks.some(
    (x) => x.startsWith(id === "twinRiver" ? "river" : "scale") && has(x),
  );
}
export function inheritance(p: Page, k: Hall) {
  const { show, fight, add, mark, b, v } = p;
  const river = k === "twinRiver";
  const art = river ? "sunken-palace" : "star-steles";
  const rival = river ? "纪闻霜" : "阙行舟";
  const name = river ? "归灯诀" : "归窍剑图";
  const key = river ? "river" : "scale";
  const beast = river ? "衔月灵虺" : "吞星鳞蛟";
  const finish = (result: string, text: string) => {
    mark(key + result);
    delete v.trip;
    b.last = text;
  };
  show(
    river ? "两界河 · 灯中鳞" : "天衡遗府 · 棋下龙吟",
    river
      ? "最后一道分念靠岸。纪闻霜一指灯下，灵虺已把灯芯缠紧。“我取灯油，你拓灯上的诀，如何？”"
      : "独子落定，碑下传来一声龙吟。阙行舟按住出鞘的剑。“鳞蛟腹里有半张剑图。你若肯分，背后交给我。”",
    art,
    rival,
    "sky-weight",
  );
  const promised = v.routes?.[k]?.path === "ally";
  if (promised)
    p.frame.story = river
      ? "纪闻霜将灯芯分作两截。“说好了，一人一半。我按住它的头，尾巴交给你！”"
      : "阙行舟把断索丢在你脚边。“一人半卷。方才我拉着你，这回该你护住我的背了。”";
  for (const share of promised ? [true] : [true, false]) {
    const a = fight(
      share ? "joinGuard" : "soloGuard",
      share ? "并肩取法" : "独自截下" + name,
      beast,
      river ? 485 : 815,
      river ? 57 : 86,
      (win) => {
        if (!win) {
          finish(
            "Lost",
            rival + "抢在石门合拢前取走" + name + "。你再回头，阵纹已经暗了。",
          );
          return;
        }
        finish(
          share ? "Shared" : "Taken",
          share
            ? river
              ? "纪闻霜收好灯油，替你扶稳了灯。归灯诀入手，雷下守势可护心念。"
              : "阙行舟分出半张剑图。“另一半你拿着。看清它回头那一剑。”辨后攻可用归窍。"
            : river
              ? "你收尽灯油。纪闻霜松了手。“下回泉眼前，各凭本事。”雷下守势更强。"
              : "阙行舟收起空鞘。全图入手，辨后出剑更强。阙行舟在界桩上留了一道封剑。",
        );
      },
      (share ? "有人护背，分取传承" : "独得全篇，结下争宝之怨") +
        " · 败退即失传承",
      "beast",
    );
    if (a.foe && share) a.foe.attack -= river ? 9 : 14;
  }
  add("back", "暂且收念", "已解的机关保留", () => {
    delete v.trip;
    b.last = "阵门尚留一线。";
  });
}
