module.exports = async function (p, opts, i, fallback, picture) {
  const has = (id) => opts.some((o) => o[0] === id && !o[2]);
  if (has("sluiceTrial")) return "sluiceTrial";
  if (!has("closeSluice")) return fallback;
  const lights = await p
    .locator(".valves .piece")
    .evaluateAll((es) => es.map((e) => e.classList.contains("on")));
  if (!lights.length) throw Error("missing device");
  await picture("valves-" + lights.length + "-" + lights.map(Number).join(""));
  if (has("verify")) return "verify";
  for (let mask = 1; mask < 1 << lights.length; mask++) {
    const flip = (k) =>
      Number(k >= 0 && k < lights.length && !!(mask & (1 << k)));
    if (lights.every((v, k) => +v === (flip(k - 1) ^ flip(k) ^ flip(k + 1))))
      return "set" + lights.findIndex((_, k) => flip(k));
  }
  throw Error("no valve solution");
};
