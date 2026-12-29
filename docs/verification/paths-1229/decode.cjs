const { chromium } = require("playwright"),
  fs = require("node:fs");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage();
    await p.goto(process.env.GAME_URL || "http://127.0.0.1:5374");
    await p.exposeFunction("writePcm", (key, data) =>
      fs.appendFileSync(
        process.argv[2] + "/" + key + ".pcm",
        Buffer.from(data, "base64"),
      ),
    );
    const files = await p.evaluate(async () => {
      const { audioUrl } = await import("/src/foundation-audio.ts"),
        { musicNames } = await import("/src/local-music.ts");
      const ctx = new OfflineAudioContext(2, 1, 44100),
        out = [];
      for (const key of Object.keys(musicNames)) {
        const url = audioUrl(key),
          res = await fetch(url);
        const buf = await ctx.decodeAudioData(await res.arrayBuffer());
        for (let c = 0; c < buf.numberOfChannels; c++) {
          const bytes = new Uint8Array(buf.getChannelData(c).buffer);
          for (let i = 0; i < bytes.length; i += 524288) {
            let str = "";
            for (let j = i; j < i + 524288 && j < bytes.length; j += 16384)
              str += String.fromCharCode(...bytes.subarray(j, j + 16384));
            await window.writePcm(key + "." + c, btoa(str));
          }
        }
        out.push(url);
      }
      return out;
    });
    console.log(files.join("\n"));
  } finally {
    await b.close();
  }
})();
