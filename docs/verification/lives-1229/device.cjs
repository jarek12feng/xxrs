// Solve using only the rendered numbers, targets and locations.
module.exports = async function (p, opts, scene, fallback, picture) {
  const has = (key) => opts.some(([id, , disabled]) => id === key && !disabled);
  if (has("sluiceTrial")) return "sluiceTrial";
  if (!has("closeSluice")) return fallback;
  const pieces = await p.locator(".device .piece span").allTextContents();
  const desc = await p.locator(".puzzle").innerText();
  await picture("device-" + scene + "-" + pieces.join("").replaceAll("/", "_"));
  if (has("verify")) return "verify";
  const moves = [];
  if (scene === "well") {
    const x = pieces.map((s) => +s.slice(-1));
    for (let i = 0; i < 125; i++) {
      const k = [i % 5, Math.floor(i / 5) % 5, Math.floor(i / 25)];
      if (k.every((n, j) => (x[j] + 2 * n + k[(j + 2) % 3]) % 5 === 0))
        return "set" + k.findIndex((n) => n);
    }
  }
  if (scene === "shell") {
    const a = pieces.map((s) => s.match(/\d+/g).map(Number)),
      q = [{ j: a.map((x) => x[0]), path: [] }],
      seen = new Set();
    const g = desc.split("所需")[1].match(/\d+/g).slice(0, 3).join();
    for (const { j, path } of q) {
      if (seen.has(j.join())) continue;
      seen.add(j.join());
      if (j.join() === g) return "set" + path[0];
      for (let n = 0; n < 9; n++) {
        const x = j.slice(),
          b = n % 3,
          c = Math.floor(n / 3),
          v = Math.min(x[c], a[b][1] - x[b]);
        if (v && b !== c) {
          x[c] -= v;
          x[b] += v;
          q.push({ j: x, path: [...path, n] });
        }
      }
    }
  }
  if (scene === "stele") {
    const target = desc.includes("重") ? "一二三四" : "四三二一";
    function walk(x, seen, order) {
      if ("一二三四".includes(pieces[x])) order += pieces[x];
      if (!target.startsWith(order)) return false;
      if (pieces[x] === "归") return seen.length === 10 && order === target;
      if (seen.length >= 10) return false;
      for (const y of [x + 1, x - 1, x + 4, x - 4]) {
        if (
          y < 0 ||
          y >= 16 ||
          seen.includes(y) ||
          Math.abs((y % 4) - (x % 4)) > 1
        )
          continue;
        if (walk(y, [...seen, x], order)) {
          moves.unshift(y);
          return true;
        }
      }
    }
    walk(pieces.indexOf("起"), [], "");
    const remaining = Number(desc.match(/余\s*(\d+)\s*步/)[1]);
    if (moves.length) return "set" + moves[10 - remaining];
  }
  throw Error(scene + desc);
};
