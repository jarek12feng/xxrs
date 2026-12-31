const { readFileSync, writeFileSync } = require("node:fs");
const { strict: check } = require("node:assert");
const dir = __dirname + "/";
const names = {
  blade: "听松",
  spring: "长春",
  breathmain: "归元",
  breath: "归元转守中",
  case: "藏锋剑匣",
  drum: "沉江鼓",
  banner: "返魂幡",
  hold: "寄拍不结契",
  skip: "跳过",
  order: "寄拍结契",
};
const gear = ["case", "drum", "banner"];
const sum = (vs) => vs.reduce((a, b) => a + b, 0);
const total = (rows, fn) => sum(rows.map(fn));
function median(vs) {
  const a = vs.toSorted((a, b) => a - b);
  return (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2;
}
function split(file, n) {
  const [header, ...data] = readFileSync(dir + file + ".csv", "utf8")
    .trim()
    .split(/\r?\n/);
  const keys = header.split(",");
  const groups = new Map();
  for (const line of data) {
    const cols = line.split(",");
    check.equal(cols.length, keys.length);
    const row = Object.fromEntries(
      keys.map((k, i) => [
        k,
        /^\d+$/.test(cols[i]) ? Number(cols[i]) : cols[i],
      ]),
    );
    check.equal(row.end, "ascend");
    check.equal(row.postLoss + row.beforeLoss, row.losses);
    check.equal(row.defeats.split("/").filter(Boolean).length, row.losses);
    check.equal(row.main, file.split("-")[0].replace("breathmain", "breath"));
    check.equal(
      row.active,
      row.plan === "order" ? row.lot : gear.includes(row.plan) ? row.plan : "",
    );
    if (file !== "breath") check.equal(row.stanceRounds, 0);
    if (row.art !== undefined) check.equal(row.art, Number(n === 6));
    if (row.style === "late") {
      console.log("late", row.plan, row.losses, row.month);
      continue;
    }
    if (!groups.has(row.seed)) groups.set(row.seed, {});
    const g = groups.get(row.seed);
    check(!g[row.plan]);
    g[row.plan] = row;
  }
  const rows = [...groups.values()];
  check.equal(rows.length, n);
  for (const g of rows) {
    check.equal(Object.keys(g).length, 6);
    for (const x of Object.values(g)) {
      check.equal(x.beforeLoss, g.skip.beforeLoss);
      check.equal(x.lot, g.skip.lot);
    }
    for (const k of ["firstMonth", "firstStones", "paid", "save"])
      check.equal(g.order[k], g.hold[k]);
  }
  for (const id of gear)
    check.equal(rows.filter((g) => g.skip.lot === id).length, n / 3);
  return rows;
}
function cmp(rows, to, ref) {
  const d = rows.map((g) => g[to].postLoss - g[ref].postLoss);
  return [
    sum(d),
    median(d),
    [
      d.filter((x) => x < 0).length,
      d.filter((x) => x === 0).length,
      d.filter((x) => x > 0).length,
    ].join("/"),
    Math.min(...d) + " 至 " + Math.max(...d),
  ];
}
const lines = [
  "# 逐组配对结果",
  "",
  "以沧澜拍卖之后的累计败场计，包含重试。差值按换装后减对照计算，负数为少败。每行少、平、多为同种子逐一对照的档数。月份差为飞升月份的配对中位差。",
  "",
];
function table(head) {
  lines.push(
    "| " + head.join(" | ") + " |",
    "|" + head.map(() => " --- ").join("|") + "|",
  );
}
function row(a) {
  lines.push("| " + a.join(" | ") + " |");
}
const all = {};
for (const study of [false, true]) {
  const rows = {};
  const mains = ["blade", "spring", "breathmain"];
  if (!study) mains.push("breath");
  for (const m of mains) {
    const file = study ? m.replace("breathmain", "breath") + "-study" : m;
    rows[m] = split(file, study ? 6 : 18);
    check.deepEqual(
      rows[m].map((g) => [g.skip.seed, g.skip.lot]),
      rows.blade.map((g) => [g.skip.seed, g.skip.lot]),
    );
    all[file] = rows[m];
  }
  lines.push(
    study ? "## 参悟本门第一式，六种子" : "## 常规路线，十八种子",
    "",
    "### 全种子铸器与寄拍",
    "",
    "同一种子能自铸三种灵契，只能寄拍当场的一种。寄拍两组按自然拍品混合，单列对照见下表。",
    "",
  );
  table([
    "主修",
    "方案",
    "档数",
    "总败",
    "差值合计",
    "差值中位",
    "少/平/多",
    "差值范围",
    "交锋回合",
    "月份差",
  ]);
  for (const [m, group] of Object.entries(rows)) {
    for (const p of ["skip", ...gear, "hold", "order"]) {
      row([
        names[m],
        names[p],
        group.length,
        total(group, (g) => g[p].postLoss),
        ...(p === "skip" ? ["—", "—", "—", "—"] : cmp(group, p, "skip")),
        total(group, (g) => g[p].postRounds),
        median(group.map((g) => g[p].month - g.skip.month)),
      ]);
    }
  }
  lines.push(
    "",
    "### 同价、同期、同物，只改是否结契",
    "",
    "表中三列败场依次为不交易、买入未结契、买入并结契。其余列均比较后两者。",
    "",
  );
  table([
    "主修",
    "当场拍品",
    "档数",
    "跳过",
    "入囊",
    "结契",
    "合计差",
    "中位差",
    "少/平/多",
    "差值范围",
  ]);
  for (const [m, group] of Object.entries(rows)) {
    for (const id of [...gear, "all"]) {
      const subset = group.filter((g) => id === "all" || g.skip.lot === id);
      row([
        names[m],
        names[id] ?? "合计",
        subset.length,
        ...["skip", "hold", "order"].map((p) =>
          total(subset, (g) => g[p].postLoss),
        ),
        ...cmp(subset, "order", "hold"),
      ]);
    }
  }
  lines.push("");
}
writeFileSync(dir + "pairs.md", lines.join("\n"));
for (const [m, group] of Object.entries(all)) {
  const same = group.filter(
    (g) => g.order.postLoss === g[g.skip.lot].postLoss,
  ).length;
  console.log(m, group.length, "auction vs same forge, equal losses", same);
}
