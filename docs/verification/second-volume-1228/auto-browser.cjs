const run = require("../first-volume-1228/auto-browser.cjs");
const fs = require("fs");
const visit = process.env.REUNION ? require("../reunion-1228/routes.cjs") : null;
run({
  roster:process.env.LIVES?require("../lives-1229/roster.cjs"):process.env.LINEAGE?require("../lineage-1229/roster.cjs"):process.env.PATHS ? require("../paths-1229/roster.cjs"):visit?.roster,copy:visit?.copy,
  async prepare(p, out, i) {
    if (i === 1) await p.setViewportSize({ width: 1280, height: 720 });
    if (i === 2) await p.setViewportSize({ width: 1600, height: 900 });
    if (process.env.RECORD) {
      await p.exposeFunction("recordMix", (bytes) =>
        fs.appendFileSync(out + ".pcm", Buffer.from(bytes, "base64")),
      );
      await p.addInitScript(() => {
        let rec, ctx;
        const play = HTMLMediaElement.prototype.play,
          taps = new WeakSet();
        HTMLMediaElement.prototype.play = function () {
          if (!taps.has(this) && document.querySelector(".second")) {
            taps.add(this);
            if (!ctx) {
              ctx = new AudioContext({ sampleRate: 24000 });
              rec = ctx.createScriptProcessor(4096, 1, 1);
              rec.onaudioprocess = (ev) => {
                const x = ev.inputBuffer.getChannelData(0),
                  pcm = Int16Array.from(x, (y) =>
                    Math.round(Math.max(-1, Math.min(1, y)) * 32767),
                  );
                window.recordMix(
                  btoa(String.fromCharCode(...new Uint8Array(pcm.buffer))),
                );
              };
              rec.connect(ctx.destination);
            }
            const node = ctx.createMediaElementSource(this);
            node.connect(rec);
            node.connect(ctx.destination);
            ctx.resume();
          }
          return play.call(this);
        };
      });
    }
    await p.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      window.tracks = [];
      HTMLMediaElement.prototype.play = function () {
        if (!window.tracks.includes(this)) window.tracks.push(this);
        return play.call(this);
      };
    });
  },
  async second({
    p,
    go,
    snap,
    wait,
    write,
    picture,
    main,
    i,
    seed,
    route,
    txt,
    click,
    out,
  }) {
    let battles = 0,
      last = "",
      prep = false;
    const trace = new Set(),
      r = main === "spring" ? "estate" : main === "blade" ? "snow" : "frontier";
    const read = () =>
      p.evaluate(() =>
        window.tracks
          .filter((a) => !a.paused && a.volume > 0)
          .map((a) => [a.src.split("/").pop(), a.volume.toFixed(3)]),
      );
    const early = !!process.env.BID_FIRST;
    const cold = route === "cold",
      give = route === "give";
    await p.locator('[data-stage="peak"]').waitFor();
    if (i === 5) await p.setViewportSize({ width: 960, height: 600 });
    if (i === 2 && !early)
      await p.emulateMedia({ reducedMotion: "no-preference" });
    if (await p.getByRole("button", { name: "开声", exact: true }).count())
      await click("^开声$");
    for (let n = 0; n < 240; n++) {
      const a = await snap(),
        { scene, header, opts, result, hp } = a,
        available = (id) => opts.some((x) => x[0] === id && !x[2]),
        has = (id) => opts.some((x) => x[0] === id);
      const first = (...items) => items.find(available);
      if (!scene) throw Error("missing stage");
      const stones = Number(header.match(/灵石 (\d+)/)?.[1]);
      const who = await p
        .locator(".second .actor-body")
        .getAttribute("data-actor", { timeout: 30 })
        .catch(() => "");
      const tag = scene + !!hp + who;
      if (!trace.has(tag)) {
        if (
          !hp ||
          ["cliff", "pool", "pact", "ring", "flow", "snow","westGate"].includes(scene)
        ) {
          if (
            process.env.RECORD &&
            [
              "pact","stake","tea","needle","oldForge","father","verdict","shoreMap",
              "escape",
              "letter",
              "heart",
              "cliff",
              "split",
              "ascend",
              "crown",
              "river",
              "invite",
            ].includes(scene)
          ) {
            await wait(2850);
            write({
              listen: scene,
              music: await read(),
              at: fs.existsSync(out + ".pcm")
                ? fs.statSync(out + ".pcm").size / 48000
                : 0,
            });
          }
          await wait(i === 2 && !early ? 750 : 180);
          await picture(
            "v2-" +
              scene +
              (hp ? "-battle" : "") +
              (["ring", "seal","westGate"].includes(scene) && who ? "-" + who : ""),
          );
        }
        trace.add(tag);
      }
      if (hp) {
        battles++;
        write({ ...a, action: "auto", audio: await read() });
        await go("auto");
        await p
          .locator(".second.fighting")
          .waitFor({ state: "detached", timeout: 19000 });
        const after = await snap();
        console.log(i, scene, a.title, after.result.slice(0, 75));
        write({ battle: a.title, after: after.result });
        last = "auto";
        continue;
      }
      let action = "";
      const plan = {
        peak: [cold || give ? "home" : "follow"],
        spring: [main],
        oath: [cold ? "inquiry" : give ? "devotion" : "longLife"],
        ferry: ["pair"],
        well: ["sink"],
        division: [give ? "pan" : "mine"],
        inherit: [main],
        trial: ["test"],
        seal: ["traceSeal", "consent", cold ? "publish" : "break"],
        forge: ["watch"],
        fire: ["seize"],
        commission: !has("practice")
          ? ["give", "normal"]
          : has("sword")
            ? [main === "blade" ? "sword" : "vial"]
            : give && has("bidcrystal")
              ? ["bidcrystal"]
              : cold && has("bidmirror")
                ? ["bidmirror"]
                : ["practice"],
        market: ["up80", "up20", "pass"],
        roads: [r],
        estate: ["scout", "claim"],
        snow: ["scout", "claim"],
        frontier: ["scout", "claim"],
        ore: [give ? "keep" : "take", "take"],
        chart: [cold ? "detour" : "public"],
        outer: has("promise") ? ["promise"] : ["ask", "enter"],
        pact: [cold ? "steal" : give ? "yield" : "defend"],
        escape: ["out"],
        inn: [cold ? "grudge" : "clear", "practice"],
        invite: ["wait"],
        threshold: has("probe") ? ["probe"] : [cold ? "tamper" : "amendSeal"],
        cliff: [cold ? "rise" : "ebb", "plain"],
        split: cold ? ["scroll", "he", "rope"] : ["rope", "scroll", "he"],
        letter: ["return", cold ? "silence" : "reprint"],
        heart: ["yes", "friends"],
        moon: ["open"],
        pool: ["measure", "dive"],
        gift: [give ? "bloom" : "edge", "echo"],
        meet: ["join"],
        ring: ["bout"],
        award: ["prize", "site", "guard", "parts"],
        medicine: ["retain", "garden"],
        garden: ["look", "share"],
        stable: ["practice", "forward"],
        flow: ["channel", "sign", "finish", "practice"],
        ceremony: ["return"],
        core: [
          "shareCharts",
          "vow",
          "borrow",
          "self",
          "commission",
          "repair",
          "rent",
          ...(give ? ["temper"] : []),
          "start",
        ],
        ascend: ["resolve", "method", "medicine", "press", "commit"],
        crown: ["fly"],
        river: ["rise", "end"],
      };
      if (
        early &&
        scene === "commission" &&
        has("practice") &&
        (has("bidmirror") || has("bidcrystal"))
      )
        plan.commission = [give ? "bidcrystal" : "bidmirror", "bidmirror"];
      if (i === 4)
        Object.assign(plan, {
          ferry: ["apart"],
          outer: has("promise") ? ["solo"] : ["observe", "enter"],
          pact: ["leave"],
          invite: ["skip"],
          meet: ["skip"],
          award: ["news"],
          garden: ["look", "alone"],
        });
      if (i === 3)
        Object.assign(plan, {
          ferry: ["apart"],
          division: ["pan"],
          ore: ["shard", "take"],
          pact: ["trade", "defend"],
          heart: ["friends"],
          pool: ["measure", "dive"],
          gift: ["bloom"],
          market: ["pass"],
        });
      if(process.env.HIGH && i===1) plan.heart=["friends"];
      if(process.env.HIGH && i===2 && !process.env.EARLY) plan.core=plan.core.filter(x=>x!=="vow");
      visit?.plan(i,plan,has,last);
      if(process.env.LINEAGE && i!==1&&scene==="pool")plan.pool=[await require("../lineage-1229/valves.cjs")(p,opts,i,"dive",picture)];
      if(process.env.LIVES && i!==1 && scene==="well") plan.well=[await require("../lives-1229/device.cjs")(p,opts,scene,"sink",picture)];
      if (!plan[scene]) throw Error(scene);
      let side = "";
      if (
        /伤 [1-9]/.test(header) &&
        (await p.locator("[data-menu=prepare]").count())
      )
        side = "rest";
      if (
        !side &&
        scene === "commission" &&
        has("practice") &&
        !prep &&
        (!early || (!has("bidmirror") && !has("bidcrystal") && !has("sword")))
      ) {
        side = "train";
      }
      if (
        !side &&
        scene === "core" &&
        has("self") &&
        opts.find((x) => x[0] === "self")[1].includes("需要灵蕴草")
      )
        side = "gather";
      action = first(...plan[scene]);
      if (!action && !side) {
        side =
          opts.some((x) => x[1].includes("株灵草")) && stones >= 12
            ? "herbs"
            : "work3";
      }
      if (side) {
        await p.locator("[data-menu=prepare]").click();
        const { opts: menu } = await snap();
        if (side === "train" && !menu.some((x) => x[0] === "train")) {
          prep = true;
          await p.locator("[data-menu=back]").click();
          continue;
        }
        if (!menu.some((x) => x[0] === side && !x[2])) side = "work3";
        action = side;
      }
      if (!action || !Number.isFinite(stones))
        throw Error("no choice " + scene);
      write({ ...a, action, audio: await read() });
      const before = await p.locator(".second").getAttribute("data-turn");
      if (visit && ["kettle","mountain","trail","drink","ji","compare","shore"].includes(action)) {
        await p.locator('[data-step="'+action+'"]').press("Enter"); await wait(160);
      } else await go(action);
      if (i === 2 && !early && action === "commit") await wait(2300);
      if (
        action !== "end" &&
        (await p.locator(".second").getAttribute("data-turn")) === before
      )
        throw Error("action rejected " + scene + " " + action);

      if (side && (await p.locator("[data-menu=back]").count()))
        await p.locator("[data-menu=back]").click();
      if (action === "commit") {
        await wait(600);
        await p
          .locator(".cinema-screen")
          .waitFor({ state: "detached", timeout: 35000 });
      }
      if (action === "end") {
        await wait(650);
        await p.reload();
        await wait(650);
        await click("继续游戏");
        await wait(650);
        const body = await txt();
        write({ reload: body });
        if (!(await p.locator("body").innerText()).includes("金丹"))
          throw Error("reload");
        await picture("end");
        if(process.env.HIGH) return require("../high-1229/browser.cjs")({p,go,snap,wait,write,picture,main,i,seed,click,read});
        console.log(i, "RELOADED", seed, main, header, battles);
        return;
      }
      last = action;
    }
    throw Error("too many actions " + last);
  },
});
