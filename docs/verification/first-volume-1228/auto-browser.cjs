const { chromium } = require("playwright");
async function runJourneys(continuation) {
  const b = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--autoplay-policy=no-user-gesture-required"],
  });
  const fs = require("fs"),
    dir =
      process.argv[2] ||
      fs.mkdtempSync(require("path").join(require("os").tmpdir(), "xxrs-ui-"));
  fs.mkdirSync(dir, { recursive: true });
  const roster = continuation?.roster ?? [
    ["周云岫", "blade", 1937, false, "fair"],
    ["周砺", "breath", 63211, true, "cold"],
    ["周望潮", "spring", 33041, false, "give"],
    ["周渡", "blade", 81305, true, "break"],
    ["周见川", "breath", 9641, false, "fair"],
    ["周逢秋", "spring", 55987, true, "cold"],
    ["周望潮", "spring", 33041, false, "give"],
    ["周望潮", "spring", 33041, false, "give"],
    ["周渡", "blade", 81305, true, "break"],
    ["周敛", "spring", 264254, true, "break"],
    ["周宁", "spring", 146411, true, "break"],
    ["周秋水", "spring", 217831, true, "cold"],
  ];
  async function run(i) {
    const [name, main, seed, sect, route] = roster[i],
      cold = route === "cold",
      breaks = route === "break",
      give = route === "give";
    const out = dir + "/" + i,
      write = (x) =>
        fs.appendFileSync(out + ".jsonl", JSON.stringify(x) + "\n");
    fs.writeFileSync(out + ".jsonl", "");
    let last = "",
      target = "",
      done = false,
      refines = 0,
      battles = 0,
      seq = 0,
      seen = new Set(),
      action = "";

    let ctx = await b.newContext({
        viewport: { width: 1366, height: 768 },
        reducedMotion: "reduce",
      }),
      p = await ctx.newPage();
    p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
    p.on("console", (m) => {
      if (m.type() === "error")
        console.log(m.text().slice(0, 250), m.location().url);
    });
    if (continuation?.prepare) await continuation.prepare(p, out, i);
    await p.goto(process.env.GAME_URL || "http://127.0.0.1:5298/");
    const wait = (ms) => p.waitForTimeout(ms),
      txt = async () => (await p.locator("body").innerText()).slice(-700),
      click = async (t) => {
        await p
          .getByRole("button", { name: new RegExp(t) })
          .first()
          .click();
        await wait(155);
      },
      go = async (id) => {
        await p.locator('[data-step="' + id + '"]').click();
        await wait(115);
      };
    let data = {};
    let lasttitle = "";
    p.on("response", (r) => {
      if (r.status() >= 400)
        console.log("HTTP", r.status(), r.url().slice(-100));
    });
    data.obj = async (id) => {
      await p
        .locator('[data-object="' + id + '"]')
        .first()
        .click();
      await wait(210);
    };
    data.m = async (s) => {
      for (const x of s.split(" "))
        await (x[0] === "@" ? data.obj(x.slice(1)) : click(x));
    };
    data.run = async (str) => {
      for (const x of str.split(" ")) await go(x);
    };
    data.start = async (name, sect) => {
      await wait(480);
      await click("新的旅程");
      await p.locator("#name").fill(name);
      await p.locator("#birth-seed").fill(String(seed));
      await data.m("识草 踏入仙途 十四岁");
      await data.run("look boat ashore");
      await data.m(
        "@origin 把药包挪 @origin " + (continuation?.copy?.(i)?"展开引荐帖 ":"")+"放缓呼吸 @uphill 不愿受困 听船家回话 看向岸边 @basket 我叫" + name + " 正要上山 @exit 好，劳烦 @medicine 跟温蘅学配药 文火温药 @exit @rope 循红绳走 @gate 散药缓阵 带回成株 " +
          (sect
            ? "拿出引荐纸 把左绳 请执事评议 听取门规 拜入丹堂"
            : "暂不拜师 把左绳 与药队立约"),
      );
    };

    p.setDefaultTimeout(4200);
    p.on("pageerror", (e) => write({ error: e.message }));
    async function snap() {
      return p.locator(".volume-view").evaluate((el) => ({
        scene: el.dataset.stage,
        title: el.querySelector("h1")?.innerText,
        header: el.querySelector("header")?.innerText.replace(/\s+/g, " "),
        story: el.querySelector(".words")?.innerText,
        result: el.querySelector(".response")?.innerText || "",
        hp: el.querySelector(".vital")?.innerText || "",
        opts: [...el.querySelectorAll("[data-step]")].map((x) => [
          x.dataset.step,
          x.innerText,
          x.disabled,
        ]),
      }));
    }
    async function picture(s) {
      await p.screenshot({ path: out + "-" + s + ".jpg", quality: 78 });
    }
    try {
      await data.start(name, sect);
      for (; seq < 180; seq++) {
        const a = await snap(),
          { scene, title, header, story, hp, result, opts } = a,
          has = (id) => opts.some((o) => o[0] === id && !o[2]),
          find = (id) => opts.find((o) => o[0] === id),
          first = (...ids) => ids.find(has),
          id = title.split(" · 第")[0];
        const stones = Number(header.match(/灵石 (\d+)/)?.[1]),
          grass = Number(header.match(/草 (\d+)/)?.[1]),
          base = Number(header.match(/根基 (\d+)/)?.[1]),
          pills = Number(header.match(/丹 (\d+)/)?.[1]);
        if (scene === "duel") {
          if (id !== last) {
            battles++;
            last = id;
            console.log(i, header.match(/第 \d+ 月/)?.[0], id, hp);
          }
          const button = find("auto");
          if (!button) throw Error("missing auto");
          if (button[2] || button[1].includes("暂停")) {
            if (lasttitle !== title) {
              write({ ...a, action: "continue" });
              lasttitle = title;
            }
            await wait(145);
            seq--;
            continue;
          }
          action = "auto";
          lasttitle = title;
        } else {
          last = "";
          lasttitle = "";
          if (
            /先取走|沉入水底|先取了剑穗|夹书|药已离水|空匣|失手|退下|带走了北坡|药圃这株|替你|背约|错过|等到灯油|字据|欠的半步|捎话|机关|药已离水|药箱|赠丹|押帖|已取走/.test(
              result,
            )
          )
            console.log(i, scene, result.slice(-65));
          switch (scene) {
            case "opening":
              action = main;
              break;
            case "lamp":
              action = cold ? "fight" : "pledge";
              break;
            case "promise":
              action = breaks || cold ? "leave" : "teach";
              break;
            case "cart":
              action = breaks ? "brace" : "push";
              break;
            case "cross":
              action = "save";
              break;
            case "wage":
              action = breaks || cold ? "sell" : "wage";
              break;
            case "letter":
            case "tea":
            case "visit":
            case "appointment":
              action = cold
                ? "no"
                : scene === "appointment" && (give || breaks)
                  ? "pledge"
                  : "yes";
              break;
            case "home": {
              action = first(
                i === 8 && base === 0 && pills ? "repay" : "rest",
                "rest",
                "learn",
                "refine",
                "orbit",
                "pill",
              );
              if (!action && find("refine")) {
                target = grass < 2 ? "pick" : "money";
                action = "work";
              }
              if (!action && find("base") && base < 12)
                action = has("base") ? "base" : "work";
              if (!action)
                action = first("meet", "training", "brook", "enter", "sit");
              if (!action && (find("enter") || find("brook") || find("learn")))
                action = "work";
              if (!action && find("base") && !pills) action = "dose";
              if (!action) action = "work";
              if (action === "refine") refines++;
              break;
            }
            case "orbit":
              action = first("wait", "pass");
              break;
            case "trial":
              action = sect ? "sect" : refines ? "wander" : "medicine";
              break;
            case "track":
              action = "go";
              break;
            case "spring":
              action = process.env.LINEAGE && i !== 1 ? await require("../lineage-1229/valves.cjs")(p,opts,i,"fight",picture):"fight";
              break;
            case "roots":
              action = first("gather", cold || breaks ? "shed" : "pull");
              break;
            case "yield":
              action = give ? "plant" : "sell";
              break;
            case "stream":
              action = "fern";
              break;
            case "forge":
              action = i === 8 ? "yield" : first("contest", "yield");
              break;
            case "gear":
              action = first(main === "blade" ? "sword" : "vial", "back");
              break;
            case "cave":
              action = cold ? "race" : "share";
              break;
            case "rope":
              action = cold || breaks ? "take" : "guard";
              break;
            case "notes":
              action = cold || breaks ? "own" : "copy";
              break;
            case "sluice":
              action = process.env.LIVES && i===0 ? await require("../lineage-1229/valves.cjs")(p,opts,i,"flow",picture):"flow";
              break;
            case "knife":
              action = "fight";
              break;
            case "blade":
              action = cold ? "bind" : "free";
              break;
            case "door":
              action = first(i === 8 ? "guard" : "friend", "friend", "enter");
              break;
            case "coffer":
              action = first(
                i === 8 ? "duan" : "help",
                "help",
                "duel",
                "pursue",
                "brace",
                "skill",
                "rush",
                "leave",
              );
              break;
            case "split":
              action = first(give && i !== 6 ? "gift" : "self", "self");
              break;
            case "dose":
              action = first(
                "brew",
                "read",
                "hill",
                "grow",
                "plant",
                "wait",
                "open",
              );
              if (!action) {
                target = find("brew") && grass < 4 ? "pick" : "money";
                action = "back";
              }
              break;
            case "work":
              action =
                target === "pick"
                  ? "pick"
                  : first(
                      "core",
                      "shed",
                      ...(i === 7 || i === 8
                        ? ["fire", "poison", "caravan"]
                        : []),
                      "job8",
                    );
              target = "";
              break;
            case "study":
              action = "ease";
              break;
            case "brew":
            case "heat":
              action = "slow";
              break;
            case "hill":
              action = "true";
              break;
            case "ridge":
              action = "match";
              break;
            case "knock":
              action = /掌心渐热|迎面撞|余波先收/.test(story)
                ? "pulse0"
                : "pulse1";
              break;
            case "flight":
              action = first("pei", "cart");
              break;
            case "land":
              action = "next";
              break;
            default:
              throw Error(scene);
          }
          if (
            target &&
            scene === "home" &&
            ["pick", "money"].includes(target) &&
            !find("refine")
          )
            action = "work";
        }
        write({ ...a, action });
        if (
          (i === 8 || i === 7 || i === 3) &&
          [
            "work",
            "repay",
            "guard",
            "duan",
            "pill",
            "keepWord",
            "core",
            "fire",
            "poison",
          ].includes(action)
        )
          await picture(action + seq);
        if (!has(action)) throw Error("cannot " + action + " " + scene);
        if (
          (!seen.has(scene) &&
            [
              "gear",
              "flight",
              "split",
              "spring",
              "forge",
              "door",
              "coffer",
            ].includes(scene)) ||
          (!seen.has("loss") &&
            /失手|被带走|夹书|退下/.test(result) &&
            scene === "home")
        ) {
          await picture(scene + seq);
          if (scene === "home") seen.add("loss");
        }
        seen.add(scene);
        await go(action);
        if (action === "next") {
          if (continuation) {
            await continuation.second({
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
              sect,
              txt,
              click,
              out,
            });
            done = true;
            break;
          }
          await wait(480);
          await p.reload();
          await wait(550);
          await click("继续游戏");
          await p.locator(".second h1").filter({ hasText: "试剑坡" }).first().waitFor();
          const body = await p.locator("body").innerText();
          const month = header.match(/第 \d+ 月/)?.[0];
          if (!month || !body.includes(month) || !body.includes(name) || !body.includes("筑基 · 0/600"))
            throw Error("reload");
          await picture("end");
          write({ reload: body });
          console.log(i, "DONE", header, battles);
          done = true;
          break;
        }
      }
      if (!done) throw Error("too long");
    } catch (e) {
      console.log(i, "ERROR", String(e).slice(0, 200), await txt());
      process.exitCode = 1;
      await picture("ERR");
    }
    await ctx.close();
  }
  try {
    const chosen = process.argv.slice(3);
    for (const i of chosen.length
      ? chosen.map(Number)
      : roster.map((_, i) => i))
      await run(i);
  } finally {
    await b.close();
  }
}
module.exports = runJourneys;
if (require.main === module) void runJourneys();
