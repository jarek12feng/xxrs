import type { State } from "../world";

export const outerVaultRisk = "外府限十六合，败退伤势 +2，主动撤回不加伤。";

// Shared combo text assumes that the setup took a round. Here it happened at the gate.
export function sluiceWording(s: State, text: string) {
  const d = s.outerSea.duel;
  return d?.depth === 1 && !d.turn && d.effect ? text.replace(/上一?合/g, "入阵前") : text;
}

const readings = {
  listen: {
    label: "石槽里的回声",
    clue: "你像当年在蒲团边听檐水那样，慢慢放长呼吸。浪拍石阶，铜螯纹丝不动。等槽底那一声闷响传来，铜蟹才屈螯。每一回都如此。",
    choices: [
      { id: "wave", label: "浪拍石阶时沉气", effect: "",
        result: "你一口气已吐尽，铜螯才抬起来。只得重新起势。" },
      { id: "echo", label: "槽底响时沉气", effect: "guard",
        result: "铜螯才抬，你的气息已沉到脚底。掌中蓄足了守势。" },
    ],
  },
  gather: {
    label: "石槽边的苔根",
    clue: "当年蒲团旁那两株灵草，根就藏在湿痕底下。你拨开石槽边的苔叶，叶尖顺着退潮倒向海口，根下的白沫却一粒粒钻向门里。",
    choices: [
      { id: "root", label: "沿根须探入门下", effect: "discern",
        result: "你循着根下的水脉，摸到了阵眼的背面。阵路已明，首合攻守皆有余地。" },
      { id: "leaf", label: "沿叶尖探向海口", effect: "",
        result: "叶尖下只有退潮的浅水。门里铜螯抬起，你收手迎战。" },
    ],
  },
} as const;

const split = {
  id: "split", label: "分雨 · 以丹气分潮", effect: "guard",
  result: "你照着当年分开蟒尾水墙的手势一拂，两股潮水在石门前分开。铜螯还未抬起，守势已足。",
} as const;

export type SluiceChoice = "split" | (typeof readings)[keyof typeof readings]["choices"][number]["id"];

export function sluiceReading(s: State) {
  const o = s.outerSea;
  if (s.realm !== 2 || o.location !== "ruins" || !o.prepared || o.cleared || o.duel) return;
  const trace = s.qiJourney.traces?.find(t => t === "listen" || t === "gather");
  const reading = trace && readings[trace];
  if (!s.qiJourney.shadows?.python?.best) return reading;
  const clue = "石槽间翻起两层水墙，像极了药谷青蟒扫过的那一潭水。";
  return {
    label: reading?.label ?? "石槽间的水墙",
    clue: (reading?.clue ?? "") + clue,
    choices: [...(reading?.choices ?? []), split],
  };
}

export function sluiceChoice(s: State, id: SluiceChoice) {
  return sluiceReading(s)?.choices.find(choice => choice.id === id);
}
