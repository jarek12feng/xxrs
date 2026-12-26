import type { Move } from "../../combat";
import { heChongArt, injuredWrist } from "../../secret-pact/practice";
import type { State } from "../../world";

// The hall encounter is fixed on arrival. A later retreat cannot age his move.
export function returningArt(s: State) {
  const rival = s.conclave.rival;
  if (!rival || !Array.isArray(s.correspondence?.letters)) return;
  const art = heChongArt(s);
  if (!art) return;
  const letter = s.correspondence.letters.find(
    (l) => l.id === "he-chong:practice:" + art,
  );
  if (!letter || rival.arrived - letter.received < 20 * 12) return;
  // The technique is fixed on entry. He is speaking on the player's return.
  const years = Math.floor((s.month - letter.received) / 12);
  const knot =
    s.secretPact.preparation === "anchor"
      ? "照玄那枚阵钉"
      : "你当年空手接的那根绳";
  const wrist = injuredWrist(s) ? "右腕？不劳你费心。" : "";
  return {
    art,
    say:
      wrist +
      (art === "wind"
        ? `断碑驿那两盏纸灯，${years}年前便耐得住我的回风扣了。${knot}，可还经得住？`
        : `${years}年前，在断碑驿练悬鞘式，我绞断了三根麻绳。今日换${knot}试试。`),
  };
}

type Art = NonNullable<ReturnType<typeof returningArt>>["art"];

// After a successful catch the cord is pinned under the puppet. Otherwise
// He keeps the tension and can press the player with the full weight of it.
export function followThrough(art: Art, caught: boolean) {
  if (art === "wind")
    return caught
      ? {
          answer: "discern",
          tell: "方才红缆绊住了傀儡。贺崇翻出回风扣，两股风绕向你身后，只有左股贴水带起白沫。",
          hit: "你循着白沫引风，风刃削进石甲。",
          miss: "右边的风一触就散，左肩却多了道血痕。",
        }
      : {
          answer: "guard",
          tell: "方才你退了半步。贺崇一拢五指，回风扣两侧的风挤到一处，正抵着你胸口。",
          hit: "你沉肩架住风墙，终于站稳了脚。",
          miss: "风墙迎胸撞来，你直退到石阶边。",
        };
  return caught
    ? {
        answer: "strike",
        tell: "方才红缆绊住了傀儡。贺崇改使悬鞘式，左肘抬起，鞘口下露出一截绷紧的绳。",
        hit: "你抢在落鞘前击断绳头，断绳回弹，抽裂了石甲。",
        miss: "空鞘一翻，绳头从石足下弹起，扫中你的膝弯。",
      }
    : {
        answer: "guard",
        tell: "方才你失了脚。贺崇左手压下悬鞘式，脚边三块石板一齐翘了起来。",
        hit: "你屈膝下沉，石板在脚下重新合拢。",
        miss: "石板翻起，连人带水把你掀了出去。",
      };
}

export function resolveFollowThrough(art: Art, caught: boolean, move: Move) {
  const next = followThrough(art, caught);
  const hit = next.answer === move;
  if (!hit && move === "guard")
    return {
      phase: "exchange" as const,
      damage: 0,
      incoming: 0,
      note: "你收臂护住要害，贺崇抽身退回岸上。",
    };
  return {
    phase: "exchange" as const,
    damage: hit && caught ? 6 : 0,
    incoming: hit ? (caught ? 0 : -4) : 4,
    note: hit
      ? next.hit + (caught ? "借势伤害 +6。" : "承伤 −4。")
      : next.miss + "承伤 +4。",
  };
}
