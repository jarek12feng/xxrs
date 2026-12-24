import type { State } from "../world";
import type { Key } from "./hidden-site-content";

type Choice = { label: string; value: number };
export interface Trial {
  title: string;
  clue: string;
  actions: Choice[];
  result: string;
  solved: boolean;
  bonus: number;
  months: number;
  prize: string;
  marks?: string[];
}
const keysOf = (...labels: string[]) =>
  labels.map((label, value) => ({ label, value }));

// Local projection. A partial solution can be undone without touching the save,
// and a forged claim is replayed against the same bound on the command side.
export function siteTrial(
  s: State,
  key: Key,
  steps: number[],
): Trial | undefined {
  if (
    s.version < 146 ||
    !Array.isArray(steps) ||
    steps.length > 6 ||
    Array.from(steps).some((i) => !Number.isInteger(i) || i < 0 || i > 2)
  )
    return;
  const top = steps.at(-1);
  const word = steps.join("");
  if (key === "dew") {
    if (steps.length > 3) return;
    const drops = ["根须", "叶尖", "石缝"];
    const wet = [2, 0, 1];
    return {
      title: "接住悬露",
      clue: "石中响一声，露珠便挪一处。循着水光，莫让三滴露沾地。",
      actions: keysOf(...drops),
      marks: drops.map(
        (d, i) => d + (wet[steps.length] === i ? " · 凝露" : ""),
      ),
      result:
        word === "201"
          ? "掌中三滴露聚成一线。"
          : "接住 " +
            steps.filter((v, i) => v === wet[i]).length +
            " / 3 滴" +
            (steps.some((v, i) => v !== wet[i]) ? " · 有露落空，退一步。" : ""),
      solved: word === "201",
      bonus: 8,
      months: 1,
      prize: "泉心润脉",
    };
  }
  if (key === "vein") {
    if (steps.length > 4) return;
    let water = 0,
      gap = 3;
    for (const i of steps) {
      if (i === 0) water += 2;
      else if (i === 1) {
        water--;
        gap--;
      } else {
        water -= 2;
        gap -= 2;
      }
      if (water < 0 || water > 3 || gap < 0) return;
    }
    return {
      title: "补合地脉",
      clue: "泉池只容三勺。引泉一次得两勺，每勺能补一寸裂口。",
      actions: keysOf("引泉", "补一寸", "补两寸"),
      marks: ["池中 " + water + " 勺", "裂口 " + gap + " 寸"],
      result: !gap ? "水声渐远，山脉接续。" : "补齐三寸，让泉水归流。",
      solved: gap === 0,
      bonus: 21,
      months: 2,
      prize: "山根反哺",
    };
  }
  if (key === "chamber") {
    if (steps.length > 4) return;
    const breath = ["吐", "纳", "屏息"];
    const score = "1201";
    return {
      title: "隔扉合息",
      clue: "扉后传来「吐、停、纳、吐」。吐时你纳，纳时你吐，停时同歇。",
      actions: keysOf(...breath),
      marks: steps.map((i) => breath[i]!),
      result:
        word === score
          ? "一灯照出两道人影。"
          : score.startsWith(word)
            ? "灯火安稳 · 第 " + (steps.length + 1) + " 息"
            : "灯影乱了，退回相合之处。",
      solved: word === score,
      bonus: 24,
      months: 2,
      prize: "坐忘一息",
    };
  }
  if (key === "furnace") {
    if (steps.length > 3 || new Set(steps).size !== steps.length) return;
    const moves = ["送火", "封炉", "拢灰"];
    return {
      title: "续炼残丹",
      clue: "炉底留书「先聚丹砂，再见真焰，香起即闭」。",
      actions: keysOf(...moves),
      result: steps.length
        ? steps.map((i) => moves[i]).join(" → ") +
          (steps.length === 3 && word !== "201" ? " · 丹香走散了。" : "")
        : "灰里埋着未尽的丹砂。",
      solved: word === "201",
      bonus: 27,
      months: 2,
      prize: "余火温脉",
    };
  }
  if (key === "tide" && s.outerSea.cleared >= 1) {
    // Two reflections share the same tell. Follow the one that reverses on the second pulse.
    if (steps.length > 2) return;
    const reversed = s.outerSea.pact === "share";
    const first = reversed ? 2 : 0;
    const last = 2 - first;
    return {
      title: "逐蜃寻鳞",
      clue: "外府石刻上写着「真龙吐砂，回身逆潮」。先看哪扇门正吐砂，再循逆鳞追入另一扇。",
      actions: keysOf("探潮门", "探月门", "探砂门"),
      marks:
        steps.length === 0
          ? reversed
            ? ["水静", "无砂", "砂涌"]
            : ["砂涌", "无砂", "水静"]
          : reversed
            ? ["逆鳞", "月影", "空壳"]
            : ["空壳", "月影", "逆鳞"],
      result:
        steps.length === 0
          ? "水底起了三道漩涡。"
          : steps[0] !== first
            ? "门后只有一片空影。退一步，再看细砂。"
            : steps.length === 1
              ? "龙尾掠过，鳞光出现在对岸。"
              : top === last
                ? "鳞下的真血已被丹光托住。"
                : "蜃影散了，再看逆鳞。",
      solved: word === "" + first + last,
      bonus: 72,
      months: 3,
      prize: "蜃血洗丹",
    };
  }
  if (key === "eye" && s.conclave.stage === 1) {
    let heat = 1;
    for (const step of steps) {
      if (step > 1) return;
      heat += step === 0 ? 3 : -2;
      if (heat < 0 || heat > 7) return;
    }
    return {
      title: "以海为炉",
      clue: "刻痕停在第五道。引地火上升三道，引寒流降两道。莫让火离开炉壁的七道刻线。",
      actions: keysOf("引地火 ＋3", "引寒流 −2"),
      marks: Array.from({ length: 7 }, (_, i) => (i < heat ? "阳" : "阴")),
      result:
        heat === 5
          ? "水火相济，寒焰结出雷纹。"
          : "炉温 " + heat + " / 7　·　调至第五道",
      solved: heat === 5,
      bonus: 78,
      months: 4,
      prize: "寒焰炼丹",
    };
  }
  if (key === "shadow" && s.conclave.stage === 2) {
    if (steps.length > 3) return;
    const order =
      s.journey.main === "blade"
        ? [1, 0, 2]
        : s.journey.main === "spring"
          ? [0, 2, 1]
          : [2, 1, 0];
    const parts = ["丹田", "眉心", "掌心"];
    return {
      title: "照见婴身",
      clue:
        "石镜中，小人依次点过" +
        order.map((i) => parts[i]).join("、") +
        "。倒行一遍，把他的神念收回自身。",
      actions: keysOf(...parts),
      result: steps.length
        ? steps.map((i) => parts[i]).join(" → ")
        : "镜外的你，掌心朝下。",
      solved: word === order.reverse().join(""),
      bonus: 54,
      months: 3,
      prize: "婴影合身",
    };
  }
  if (key === "husk" && s.conclave.stage === 3) {
    if (steps.length > 4) return;
    const goal = s.discoveries?.eye === "attuned" ? [1, 2, 0] : [2, 0, 1];
    const ring = ["金壳", "天光", "蝉蜕"];
    const wind =
      steps.reduce((v, i) => v + (i === 0 ? 1 : i === 1 ? 2 : 0), 0) % 3;
    const wing = steps.reduce((v, i) => v + (i === 0 ? 0 : 1), 0) % 3;
    const won = wind === goal[0] && wing === goal[1];
    return {
      title: "解蜕出壳",
      clue:
        "沿金壳、天光、蝉蜕轮转。将清气送至" +
        ring[goal[0]!] +
        "，婴影送至" +
        ring[goal[1]!] +
        "。每次牵引前，先看两者会落在何处。",
      actions: keysOf("气行一步", "气行两步 · 影随一步", "只移婴影"),
      marks: ring.map(
        (k, i) => k + " " + (wind === i ? "气" : "") + (wing === i ? "影" : ""),
      ),
      result: won
        ? "丹壳裂开一道细缝，神念已能进出。"
        : "清气在" + ring[wind] + " · 婴影在" + ring[wing],
      solved: won,
      bonus: 94,
      months: 6,
      prize: "神念离丹",
    };
  }
}
