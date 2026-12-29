module.exports = async function ({
  p,
  go,
  snap,
  wait,
  write,
  picture,
  main,
  i,
  seed,
  click,
  read,
}) {
  const seen = new Set(),
    lost = {},
    results = [];
  let prepared = 0,
    work = 0;
  for (let step = 0; step < 380; step++) {
    const a = await snap(),
      { scene, header, hp, opts } = a;
    const valid = (id) => opts.some((x) => x[0] === id && !x[2]);
    const available = (id) => opts.some((x) => x[0] === id);
    const k = scene + (hp ? "-duel" : "");
    if (!seen.has(k)) {
      seen.add(k);
      await wait(90);
      await picture("high-" + k);
      console.log(i, scene, a.title);
    }
    if (scene === "finish") {
      write({ complete: header, results, work });
      console.log(
        "FINISH",
        main,
        seed,
        header,
        work,
        results.length,
        results.filter((x) => x.includes("败。")).length,
      );
      await wait(480);
      await p.reload();
      await wait(700);
      await click("继续游戏");
      await wait(450);
      await picture("reloaded");
      if ((await snap()).scene !== "finish") throw Error("reload");
      return;
    }
    if (hp) {
      write({ ...a, action: "auto", audio: await read() });
      await go("auto");
      await p
        .locator(".second.fighting")
        .waitFor({ state: "detached", timeout: 20000 });
      const r = (await snap()).result;
      results.push(r);
      if (r.includes("败。")) lost[scene] = (lost[scene] || 0) + 1;
      prepared = 0;
      continue;
    }
    const plan = {
      answer: ["both", "stay"],
      bid: i === 1 ? ["pass"] : ["joint", "raise", "pass"],
      he: [i === 1 ? "give" : "he"],
      pool: ["embryo", "sword", "lotus", "pool"],
      brew: ["self", "hire"],
      thunder: [i === 2 ? "safe" : "hard"],
      late: [["force", "mind", "earth"][i]],
      seal: [i === 1 ? "manual" : "seal"],
      promise: ["pledge", "apart"],
      ridge: ["wait", "friend"],
      ridgeEnd: ["ask", "friend"],
    };
    if (scene === "navigate" && opts.some(([id]) => id.startsWith("align"))) {
      const targets = a.story
        .match(/停在 (\d+)、(\d+)、(\d+) 格/)
        .slice(1)
        .map(Number);
      plan.navigate = opts
        .map(([id]) => id)
        .filter(
          (id) =>
            id.startsWith("align") &&
            targets.every((v, j) => Number(id.slice(5)) % (j + 3) === v),
        );
    }
    if (process.env.PATHS) {
      plan.trade = [i === 2 ? "sellPrint" : "refuse", "refuse"];
      plan.wick = [i === 1 ? "free" : "teachLamp"];
      plan.gate = [
        i === 0 ? "pairGate" : "keepForge",
        "lead",
        "keepForge",
        "knock",
      ];
      if (i === 0) plan.forgeHome = ["moveForge", "northForge"];
      if (i === 2) plan.truthSky = ["jointSky", "publish"];
    }
    if(process.env.LIVES){
      if(i===0){plan.lamp=["fire"];plan.answer=["stay"];}
      if(i!==1){
        plan.emerge=["apprentice","lesson","sponsor","split"];
        plan.keys=["requestFord","domain","marrow","grow"];
        plan.note=["requestFord","grow"];
        plan.gate.unshift("requestFord");
        if(scene==="emerge"&&available("apprentice")&&!valid("apprentice"))plan.emerge=["work4"];
        if(scene==="shell"||scene==="stele")plan[scene]=[await require("../lives-1229/device.cjs")(p,opts,scene,scene==="shell"?"crab":"trace",picture)];
      }
      if(scene==="gate"&&!seen.has("letters")){
        seen.add("letters");
        await p.getByRole("button",{name:"行囊与旧事"}).click();
        await wait(240);
        await picture("letters");
        console.log("LETTERS",await p.locator(".notes").innerText().then(x=>x.split("行迹")[0]));
        await p.locator(".notes button").click();
      }
    }
    let action = plan[scene]?.find(valid) || opts[0]?.[0],
      side = "";
    if (await p.locator("[data-menu=prepare]").count()) {
      if (process.env.LIVES && scene==="emerge"&&i!==1&&available("apprentice")&&!valid("apprentice")) side="work4";
      else if (/伤 [1-9]/.test(header)) side = "rest";
      else if (lost[scene] >= 2 && prepared < Math.min(4, lost[scene]))
        side = "focus";
      else if (!valid(action)) side = "work4";
    }
    if (side) {
      await p.locator("[data-menu=prepare]").click();
      const m = await snap();
      if (!m.opts.some((x) => x[0] === side && !x[2])) side = "work4";
      if (side === "work4") work += 4;
      if (side === "focus") prepared++;
      action = side;
    } else if (!valid(action))
      throw Error(
        "blocked " + scene + " " + action + " " + JSON.stringify(opts),
      );
    write({ ...a, action, audio: await read() });
    if (scene === "echo") {
      await p.locator('[data-step="' + action + '"]').press("Enter");
      await wait(160);
    } else await go(action);
    if (side && (await p.locator("[data-menu=back]").count()))
      await p.locator("[data-menu=back]").click();
  }
  throw Error("unfinished");
};
