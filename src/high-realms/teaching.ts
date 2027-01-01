import type { Art } from "./hall-practice";

// Each move controls two parts of one technique, in six grades from rest to full
// force. Keep the exercise local: the road saves completed lessons only.
export type Hands = [number, number];
export type Method = "mirror" | "half";
interface Move {
  name: string;
  task: string;
  learned: string;
  novice: Hands;
  model: Hands;
  fault: (a: number, b: number) => string;
}
interface School {
  parts: [string, string];
  signs: [string, string];
  moves: Move[];
  teach: string;
  pass: string;
}
export const schools: Record<Art, School> = {
  blade: {
    parts: ["先剑", "后剑"],
    signs: ["slash", "slash"],
    moves: [
      {
        name: "提腕",
        task: "让第一剑先离鞘，另一剑藏在腕下。",
        learned: "先让一剑离鞘，我的手腕便能转了。",
        novice: [4, 4],
        model: [4, 1],
        fault: (a, b) =>
          b > 1
            ? "两剑抢着出鞘，压住些后剑。"
            : a < 3
              ? "剑锋还在鞘中，再提一提先剑。"
              : "",
      },
      {
        name: "分光",
        task: "两道剑光都要亮，后剑落后一点，沿先剑的空处走。",
        learned: "跟在它后头，剑锋就碰不上！",
        novice: [3, 3],
        model: [4, 3],
        fault: (a, b) =>
          b < 2
            ? "后剑太弱，跟不上了。"
            : a <= b
              ? "两锋相撞。让先剑比后剑快一两分。"
              : a - b > 2
                ? "隔得远了，后剑追不上。"
                : "",
      },
      {
        name: "回鞘",
        task: "先剑入鞘，留后剑一线余光，护住手腕。",
        learned: "收回第一剑，第二剑正好护住空门。",
        novice: [0, 0],
        model: [0, 2],
        fault: (a, b) =>
          a > 0
            ? "先剑还在外头，剑口堵住了。"
            : b < 1
              ? "两剑都熄了，腕下空着。"
              : b > 3
                ? "后剑太盛，回锋擦到了袖子。"
                : "",
      },
    ],
    teach: "师妹，别盯着两把剑。看我腕子，先送出去一把。",
    pass: "她慢了半拍。后发的剑光沿着师兄留下的空处，轻轻一折，回到了腕下。",
  },
  spring: {
    parts: ["根须", "叶脉"],
    signs: ["branch", "vine"],
    moves: [
      {
        name: "入根",
        task: "先把生机藏进根须，别惊动叶芽。",
        learned: "根下暖了。原来不必一上来就催叶。",
        novice: [1, 4],
        model: [4, 1],
        fault: (a, b) =>
          b > 1
            ? "叶芽先开了，根还没站住。收些叶上的灵力。"
            : a < 3
              ? "根须还是冷的，再送些生机下去。"
              : "",
      },
      {
        name: "破土",
        task: "根与叶都得吃饱，让根比叶略盛。",
        learned: "叶尖动了，底下还有劲儿。",
        novice: [2, 4],
        model: [4, 3],
        fault: (a, b) =>
          a < 3
            ? "根须托不住新芽，再养一养根。"
            : b < 2
              ? "嫩芽还蜷着，给叶脉分些生机。"
              : b >= a
                ? "叶脉夺去了根气，根要比叶多留些。"
                : "",
      },
      {
        name: "展叶",
        task: "叶脉一展，根下只留一点暖意。",
        learned: "这样收手，叶子居然还会自己长！",
        novice: [5, 5],
        model: [2, 4],
        fault: (a, b) =>
          a > 2
            ? "根气涌得太急，枝头都弯了。"
            : a === 0
              ? "根须凉了，别把生机抽尽。"
              : b < 3
                ? "叶尖还没展开，再给些叶力。"
                : "",
      },
    ],
    teach: "师妹，先摸摸根下。等它暖了再催叶，我等你。",
    pass: "师妹收回手。两人蹲在枝头前，等到了第二片新叶。",
  },
  breath: {
    parts: ["旧息", "新息"],
    signs: ["scaleDew", "scaleDew"],
    moves: [
      {
        name: "引羽",
        task: "用一口气托起白羽，下一口先别催。",
        learned: "肩一沉，羽毛竟轻了。",
        novice: [5, 3],
        model: [4, 1],
        fault: (a, b) =>
          b > 1
            ? "两口气顶住了。松开新息，先托稳这一口。"
            : a < 3
              ? "白羽还在掌上，再送一口旧息。"
              : "",
      },
      {
        name: "换气",
        task: "旧息未尽，新息已生。两口气要托得一样稳。",
        learned: "接上了！原来换气也能托住羽毛。",
        novice: [0, 5],
        model: [3, 3],
        fault: (a, b) =>
          Math.min(a, b) < 2
            ? "吐纳之间断了一截，弱的那口还要添些力。"
            : Math.abs(a - b) > 1
              ? "羽尖偏了，让两股力再近些。"
              : a + b > 8
                ? "气太盛，白羽要被吹走了。"
                : "",
      },
      {
        name: "回息",
        task: "慢慢呼尽旧息，只靠新息把羽毛稳在眉间。",
        learned: "旧的一口走了，我也不用再憋了。",
        novice: [3, 0],
        model: [0, 3],
        fault: (a, b) =>
          a > 0
            ? "旧息还绷着，尽管吐出来。"
            : b < 3
              ? "新息不够，羽毛又落到掌上了。"
              : b > 4
                ? "太急了，白羽越过头顶了。"
                : "",
      },
    ],
    teach: "师妹，尽管换气。上一口还在这儿，我托给你看。",
    pass: "他把双手背到身后。师妹笑出了声，白羽晃了晃，仍在眉间。",
  },
};

export function example(art: Art): Hands[] {
  return schools[art].moves.map(({ model }) => [...model]);
}

// With the memory image the pupil copies the first motion, but rushes the
// second. With a broken-down lesson they remember the ending instead.
export function imitate(art: Art, taught: Hands[], method: Method): Hands[] {
  return schools[art].moves.map(({ novice }, n) => {
    const [a, b] = taught[n]!;
    if (method === "mirror") return n === 0 ? [a, b] : [a, novice[1]];
    return n === 2 ? [a, b] : [novice[0], b];
  });
}
export const vault = {
  tideBlade:
    "掌门把潮纹剑悬在剑院试剑台上。新入门的弟子一抬腕，剑便分出一道细光，陪他走完起手。",
  tideSeal:
    "镇潮印落进山门护阵的阵眼。掌门把印诀交给守阵弟子，阶前的水幕随着那双手缓缓合拢。",
  spiritPearl:
    "定神珠悬进静室。先前换气不匀的弟子也坐了下来，珠光一明一暗，跟着他的吐纳走。",
} as const;
