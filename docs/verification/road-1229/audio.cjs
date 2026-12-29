const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage();
    await p.goto(process.env.GAME_URL || "http://127.0.0.1:5173");
    const result = await p.evaluate(async () => {
      const { audioUrl } = await import("/src/foundation-audio.ts");
      const { films, finale } = await import("/src/presentation/cinema.ts");
      const names = Array.from(
        new Set([
          "home",
          "hollow-stone",
          "vista",
          "herb-lamplight",
          "last-banner",
          "heavens-close",
          "sky-weight",
          "split-echo",
          "crossing-blades",
          "grand-ruins",
          "iron-pass",
          "one-brush",
          "trade-moves",
          "shared-tea",
          "sky-reply",
          "honoured-guests",
          "margin-answered",
          ...[
            "homecoming",
            "cloudWall",
            "heart",
            "conclave",
            "vow",
            "nascent",
            "north",
            "halfGate",
            "return",
            "gate",
            "ascend",
            "stay",
            "teach",
          ].map((k) => films[k].music),
          films.farewell.suMusic,
          finale.music,
        ]),
      );
      const ctx = new OfflineAudioContext(1, 1, 44100);
      const lines = ["cue,seconds,peak,lowIntervals100ms,highEnergyIntervals"];
      for (const k of names) {
        try {
          const data = await ctx.decodeAudioData(
            await (await fetch(audioUrl(k))).arrayBuffer(),
          );
          let low = 0,
            noise = 0,
            peak = 0;
          const x = data.getChannelData(0);
          for (let i = 0; i + 4410 < x.length; i += 4410) {
            let energy = 0,
              high = 0;
            for (let j = i + 1; j < i + 4410; j++) {
              const f = x[j];
              energy += f * f;
              high += (f - x[j - 1]) ** 2;
              peak = Math.max(peak, Math.abs(f));
            }
            const db = 10 * Math.log10(energy / 4409);
            if (db < -40 && db > -75) {
              low++;
              if (high > energy * 0.5) noise++;
            }
          }
          lines.push(
            [k, data.duration.toFixed(1), peak.toFixed(4), low, noise].join(
              ",",
            ),
          );
        } catch (e) {
          lines.push(k + " ERROR " + e.message);
        }
      }
      return lines.join("\n");
    });
    console.log(result);
  } finally {
    await b.close();
  }
})();
