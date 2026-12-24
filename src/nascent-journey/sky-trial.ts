import type { State } from "../world";
import type { SkySite } from "./sky-road";
import { weave } from "./sky-weave";

// Each index is one gesture on a landmark. Replay the gestures from the
// untouched scene, so neither undo nor a cancelled challenge advances time.
export function skyTrial(s: State, site: SkySite, trace: number[]) {
  if (
    s.version < 146 ||
    !Array.isArray(trace) ||
    trace.length > 12 ||
    Array.from(trace).some((i) => !Number.isInteger(i) || i < 0 || i > 2)
  )
    return;
  const art = weave(s, site, []);
  if (!art) return;
  const main = s.journey.main;
  const school = main === "blade" ? 0 : main === "spring" ? 1 : 2;
  function show(
    verb: string,
    clue: string,
    labels: string[],
    notes: string[],
    hint: string,
    solved: boolean,
  ) {
    return {
      ...art!,
      verb,
      clue,
      labels,
      notes,
      hint,
      solved,
      lit: (i: number) => solved || i === trace.at(-1),
    };
  }
  const line = trace.join("");
  const n = trace.length;
  switch (site) {
    case "starSea": {
      const target = [1, 2, 0][school]!;
      const turns = trace.reduce((v, i) => (v + [1, 2, 3][i]!) % 4, 0);
      const depth = trace.reduce((v, i) => (v + [0, 1, 1][i]!) % 3, 0);
      const compass = ["东", "南", "西", "北"];
      return show(
        "照星",
        "四方依东南西北轮转，海镜有三层，过第三层便回第一层。使星影落在" +
          compass[target] +
          "方第三层。",
        ["推礁", "翻镜", "逆转日轮"],
        ["转一方", "转两方 · 沉一层", "逆一方 · 沉一层"],
        "星影在" + compass[turns] + "方 · 第" + (depth + 1) + "层",
        turns === target && depth === 2,
      );
    }
    case "hangingStone": {
      if (n > 3 || new Set(trace).size !== n) return;
      const verses = ["拂袖入青冥", "一息生丹田", "丹破婴儿啼"];
      return show(
        "倒读碑文",
        "碑背的脚印从云端走向山下。循那位前辈归来的路，倒着读完他的一生。",
        ["拓天痕", "拭苔", "叩碑心"],
        verses,
        trace.map((i) => verses[i]).join(" · ") +
          (n === 3 && line !== "021" ? " · 篆纹断了" : "") ||
          "碑阴空白，待你落笔。",
        line === "021",
      );
    }
    case "skyWall": {
      let strain = 2,
        anchors = 0;
      for (const i of trace) {
        if (i === 0) strain += 2;
        else if (i === 1) {
          strain -= 3;
          anchors++;
        } else strain--;
        if (strain < 0 || strain > 5 || anchors > 2) return;
      }
      return show(
        "钉住断层",
        "借裂隙蓄力，地力只容五重。打下两枚定山钉，再卸尽余力。",
        ["撬开白隙", "钉入山根", "卸向重影"],
        ["蓄两重", "用三重 · 下一钉", "卸一重"],
        "地力 " + strain + " / 5　·　山钉 " + anchors + " / 2",
        strain === 0 && anchors === 2,
      );
    }
    case "thunderWell": {
      if (n > 4) return;
      const bolts = [
        "云心将亮，先截火种",
        "余雷上冲，引向天顶",
        "雷横劈而来，借雷脊折返",
      ];
      const pattern = [
        [2, 1, 0, 2],
        [0, 2, 2, 1],
        [1, 0, 1, 2],
      ][school]!;
      const hit = trace.some((v, i) => pattern[i] !== v);
      return show(
        "渡雷",
        "接住四道雷。紫芒初生便截，横雷折返，冲天雷顺势送走。",
        ["截紫芒", "送上天顶", "借脊折雷"],
        ["云心", "天顶", "雷脊"],
        hit
          ? "雷火乱窜，退回失手前一刻。"
          : n + 1 + " · " + (bolts[pattern[n]!] ?? "雷歇"),
        !hit && n === 4,
      );
    }
    case "headwater": {
      // The cloud refills the fork; the smaller basin empties into the river.
      let fork = 0,
        pool = 0;
      for (const i of trace) {
        if (i === 0) {
          if (!pool) return;
          pool = 0;
        }
        if (i === 1) {
          const flow = Math.min(fork, 3 - pool);
          if (!flow) return;
          pool += flow;
          fork -= flow;
        }
        if (i === 2) {
          if (fork === 5) return;
          fork = 5;
        }
      }
      return show(
        "量取源水",
        "蓄满分汊可得五滴。倒向阵眼，至一处满或空为止。阵眼能放水归海。让分汊恰余四滴，阵眼蓄满。",
        ["放水归海", "倒向阵眼", "引云灌满"],
        ["阵眼 " + pool + " / 3", "分汊 " + fork + " / 5", "云端流水不竭"],
        "分汊 " + fork + " 滴 · 阵眼 " + pool + " 滴",
        fork === 4 && pool === 3,
      );
    }
    case "lastStep": {
      if (n > 2) return;
      const stance = [
        [
          "青衣人绕开剑锋，去夺你身后的钟。",
          "钟声忽从门外传来，他借剑光换了方位。",
          "护住旧钟",
          "剑指门外",
          "踏住门槛",
          2,
          0,
        ],
        [
          "青衣人一步踏向门槛，要把藤根踩断。",
          "藤梢没入故土，他反身来摘你留下的种子。",
          "护住旧种",
          "藤探门外",
          "根绕门槛",
          1,
          2,
        ],
        [
          "门外响起你的声音，尾音迟了一息。",
          "门外回声散尽，脚下却有了两个人的呼吸。",
          "听故土晚钟",
          "掐断外音",
          "屏息验影",
          0,
          1,
        ],
      ] as const;
      const [first, second, a, b, c, x, y] = stance[school]!;
      const lost = trace.some((i, j) => i !== [x, y][j]);
      return show(
        "守锚争渡",
        "旧山河还系着最后一缕神念。先截他两次夺锚，再与他当面分胜负。",
        [b, c, a],
        ["罡风外", "门槛", "旧山河"],
        lost ? "他已摸到锚索，退一步重看来势。" : n === 0 ? first : second,
        !lost && n === 2,
      );
    }
  }
}
