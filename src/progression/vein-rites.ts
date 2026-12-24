import type { ReturnCommand } from "./revisit";
type Site = ReturnCommand["site"];
type Kind =
  | "pour"
  | "divide"
  | "swap"
  | "reverse"
  | "fire"
  | "cold"
  | "turn"
  | "stars"
  | "bridge"
  | "wall"
  | "storm"
  | "echo"
  | "reply";
type Rite = {
  kind: Kind;
  title: string;
  hint: string;
  signs: string;
  keys: string[];
};
const rites = {
  dew: {
    kind: "pour",
    title: "分露润根",
    hint: "从有露的叶尖引一滴给右邻。最右一叶与左端相接。",
    signs: "兰竹松荷",
    keys: ["引兰露", "引竹露", "引松露", "引荷露"],
  },
  vein: {
    kind: "bridge",
    title: "叩开泉眼",
    hint: "叩石会把本眼与右邻一同开闭，末眼与首眼相连。",
    signs: "泉石涧潭",
    keys: ["叩泉", "叩石", "叩涧", "叩潭"],
  },
  chamber: {
    kind: "swap",
    title: "换座忘年",
    hint: "挪动一席，便与右边的人影换座。末席可与首席对换。",
    signs: "童少壮翁",
    keys: ["挪首席", "挪次席", "挪三席", "挪末席"],
  },
  furnace: {
    kind: "fire",
    title: "封炉养火",
    hint: "添炭升两成火、积一分烟。鼓风升一成火、散两分烟。揭盖降两成火、散一分烟。火与烟均在零至九之间。",
    signs: "火烟",
    keys: ["添炭", "鼓风", "揭盖"],
  },
  eye: {
    kind: "cold",
    title: "寒焰交济",
    hint: "引寒添二寒、减一炎。借火添二炎、减一寒。相融各去一分。两气均在零至九之间。",
    signs: "寒炎",
    keys: ["引寒", "借火", "相融"],
  },
  shadow: {
    kind: "turn",
    title: "镜里行功",
    hint: "镜影左右相反。转身会倒转四道影子，掐诀只交换当中的两道。",
    signs: "目心掌窍",
    keys: ["左移一位", "右移一位", "转身", "掐诀"],
  },
  husk: {
    kind: "echo",
    title: "空蜕传声",
    hint: "从末声起，倒过来应和一行蝉声。每声只应一次。",
    signs: "宫商角徵羽",
    keys: ["宫", "商", "角", "徵", "羽"],
  },
  starSea: {
    kind: "stars",
    title: "倒天转斗",
    hint: "选定一星不动，另外三星按从左至右的顺序轮转一位，末星归首。",
    signs: "参商斗牛",
    keys: ["定一", "定二", "定三", "定四"],
  },
  hangingStone: {
    kind: "reverse",
    title: "断碑续剑",
    hint: "剑痕自碑首断开。选一截，把它连同之前的字一起倒转。",
    signs: "剑气凌霄",
    keys: ["翻两字", "翻三字", "翻全碑"],
  },
  skyWall: {
    kind: "wall",
    title: "穿隙缝天",
    hint: "补一处断层，本处与左右相邻的两处都会开闭。两端不相接。",
    signs: "天地玄黄",
    keys: ["补天", "补地", "补玄", "补黄"],
  },
  thunderWell: {
    kind: "storm",
    title: "封井引雷",
    hint: "聚雷添三雷。入地转两雷为一印。放电散一雷一印。雷和印均在零至九之间。",
    signs: "雷印",
    keys: ["聚雷", "入地", "放电"],
  },
  headwater: {
    kind: "divide",
    title: "分江入界",
    hint: "分一支水脉给两侧，各得一滴，源头少两滴。四支首尾相通。",
    signs: "江河湖海",
    keys: ["分江", "分河", "分湖", "分海"],
  },
  lastStep: {
    kind: "reply",
    title: "隔界答磬",
    hint: "天门外的磬声高一阶。顺次应和一行，每声升一阶，羽之后回到宫。",
    signs: "宫商角徵羽",
    keys: ["宫", "商", "角", "徵", "羽"],
  },
} satisfies Record<Exclude<Site, "tide">, Rite>;

const deltas = {
  fire: [
    [2, 1],
    [1, -2],
    [-2, -1],
  ],
  cold: [
    [2, -1],
    [-1, 2],
    [-1, -1],
  ],
  storm: [
    [3, 0],
    [-2, 1],
    [-1, -1],
  ],
};

export function playRite(r: Rite, state: string, i: number) {
  if (!Number.isInteger(i) || i < 0 || i >= r.keys.length) return;
  const t = r.kind;
  if (t === "echo" || t === "reply")
    return state.length < 4 ? state + r.signs[i] : undefined;
  const a = [...state],
    j = (i + 1) % 4;
  if (t === "swap") [a[i], a[j]] = [a[j]!, a[i]!];
  else if (t === "reverse")
    return a
      .slice(0, i + 2)
      .reverse()
      .concat(a.slice(i + 2))
      .join("");
  else if (t === "turn") {
    if (i === 0) a.push(a.shift()!);
    if (i === 1) a.unshift(a.pop()!);
    if (i === 2) a.reverse();
    if (i === 3) [a[1], a[2]] = [a[2]!, a[1]!];
  } else if (t === "stars") {
    const rest = a.filter((_, x) => x !== i);
    rest.unshift(rest.pop()!);
    rest.splice(i, 0, a[i]!);
    return rest.join("");
  } else if (t === "bridge" || t === "wall") {
    return a
      .map((x, k) =>
        (t === "bridge" ? k === i || k === j : Math.abs(k - i) <= 1)
          ? x === "开"
            ? "闭"
            : "开"
          : x,
      )
      .join("");
  } else {
    const values = a.map(Number);
    if (t === "divide" || t === "pour") {
      values[i]! -= t === "pour" ? 1 : 2;
      values[j]!++;
      if (t === "divide") values[(i + 3) % 4]!++;
    } else deltas[t][i]!.forEach((v, k) => (values[k]! += v));
    if (values.some((x) => x < 0 || x > 9)) return;
    return values.join("");
  }
  return a.join("");
}
export function riteFor(k: Site, seed: number, visit: number) {
  if (k === "tide") return;
  const r: Rite = rites[k],
    t = r.kind;
  const n = (seed + visit * 37) >>> 0;
  const initial =
    t === "echo" || t === "reply"
      ? ""
      : t === "bridge" || t === "wall"
        ? [0, 1, 2, 3].map((i) => (n & (1 << i) ? "闭" : "开")).join("")
        : t === "pour" || t === "divide"
          ? "2222"
          : t === "fire" || t === "cold" || t === "storm"
            ? String(3 + (n % 4)) + String(3 + ((n >>> 3) % 4))
            : r.signs;
  if (t === "echo" || t === "reply") {
    const line = (v: number) =>
      [1, 5, 25, 125].map((base) => r.signs[Math.floor(v / base) % 5]).join("");
    const answer = (s: string) =>
      t === "echo"
        ? [...s].reverse().join("")
        : [...s].map((c) => r.signs[(r.signs.indexOf(c) + 1) % 5]).join("");
    const left = line(n),
      right = line(n + 91);
    return {
      ...r,
      initial,
      left,
      right,
      focus: answer(left),
      pill: answer(right),
    };
  }
  // Keep both outcomes reachable within four gestures. Exclude the
  // initial state and trivial one-gesture results, even for old saves.
  const seen = new Set([initial]);
  let level = [initial];
  const goals: string[] = [];
  for (let depth = 1; depth <= 4; depth++) {
    const next: string[] = [];
    for (const v of level)
      for (let i = 0; i < r.keys.length; i++) {
        const a = playRite(r, v, i);
        if (a !== undefined && !seen.has(a)) {
          seen.add(a);
          next.push(a);
        }
      }
    if (depth >= 2) goals.push(...next);
    level = next;
  }
  const index = n % goals.length;
  const left = goals[index]!,
    right =
      goals[
        (index +
          1 +
          ((t === "fire" ? n >>> 4 : Math.floor(n / goals.length)) %
            (goals.length - 1))) %
          goals.length
      ]!;
  return { ...r, initial, left, right, focus: left, pill: right };
}
export type VeinRite = NonNullable<ReturnType<typeof riteFor>>;
export function readRite(r: VeinRite, path: number[]) {
  let value = r.initial;
  for (const i of path.slice(1)) {
    const next = playRite(r, value, i);
    if (next === undefined) return;
    value = next;
  }
  return value;
}
