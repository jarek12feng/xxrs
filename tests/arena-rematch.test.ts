// @vitest-environment happy-dom
import { createApp, h, nextTick, ref } from "vue";
import { beforeAll, expect, it, vi } from "vitest";
import { createGame, dispatch, migrateSave, validState, type State, type Intent } from "../src/core";
import { duelIntent } from "../src/social";
import { activityInterruption } from "../src/scene-activity";
import { foundationStep } from "../tools/foundation-playthrough";
import { returningPeers } from "../src/arena/peers";
import ArenaYard from "../src/arena/ArenaYard.vue";

function player(path: "sword" | "wood", early = false) {
  let s = createGame("映溪", path, 42, "insightful", path === "sword" ? "male" : "female");
  let seq = 0;
  function send(i: Intent) {
    const n = dispatch(s, { ...i, id: "compare-" + (++seq) });
    if (n === s || seq > 750) throw Error(i.type);
    s = n;
  }
  function until(condition: (s: State) => boolean) {
    while (!condition(s) || activityInterruption(s)) send(foundationStep(s));
    expect(validState(s)).toBe(true);
    return s;
  }
  until(s => s.qi >= (early ? 96 : 120));
  for (const round of early ? [1] : [1, 2]) {
    send(round === 1 && !early ? { type: "arenaScout", flag: true } : { type: "arenaScout" });
    send({ type: "arenaStart" });
    while (s.social.arena.duel) send({ type: "arenaTurn", stance: duelIntent(s)! });
    expect(s.social.arena.wins).toBe(round);
  }
  return until;
}

let early: State, middle: State, late: State, sword: State, after: State;
beforeAll(() => {
  early = player("wood", true)(s => s.qi >= 120);
  const until = player("wood");
  middle = until(s => s.month >= 85);
  late = until(s => s.qi >= 240);
  after = until(s => s.realm === 1);
  sword = player("sword")(s => s.qi >= 240);
});

const gong = (s: State) => returningPeers(s).find(p => p.id === "gongyan")?.rematch;
it("有过交手才能试劲，时间先后须有纪事可查，已筑基的裴逐风不再当炼气对手", () => {
  expect(gong(early)?.caught).toContain("小周天");
  expect(gong(middle)).toBeUndefined();
  expect(gong(late)?.realm).toBe("炼气后期");
  expect(gong(late)?.caught).not.toContain("那回");
  expect(gong(after)?.caught).toContain("台上赢我那回，你还没筑基");
  expect(returningPeers(after).map(p => p.name)).toEqual(["巩砚"]);
  const dated = structuredClone(after);
  dated.proofChronicle!.entries = dated.proofChronicle!.entries.filter(e => e.fact !== "foundation");
  expect(gong(dated)?.caught).not.toContain("那回");
  expect(gong({ ...late, injury: 1 })).toBeUndefined();
  expect(gong({ ...late, status: "dead" })).toBeUndefined();
  expect(gong({ ...late, month: 984 })).toBeUndefined();
  expect(gong(migrateSave(JSON.parse(JSON.stringify(late))))).toEqual(gong(late));
});

it("取当前主修，换功后只留对应运劲方式，正式登台后不再有台下试劲", () => {
  expect(gong(sword)?.label).toContain("听松剑经");
  expect(gong(late)?.label).toContain("长春诀");
  const breath = dispatch(late, { type:"equip", technique:"breath", id:"return-breath" });
  expect(gong(breath)?.label).toContain("归元息");
  const observe = dispatch(breath, { type:"arenaScout", id:"observe-qiu" });
  const duel = dispatch(observe, { type:"arenaStart", id:"fight-qiu" });
  expect(duel.social.arena.duel?.opponent).toBe(2);
  expect(gong(duel)).toBeUndefined();
});

it.each(["送他过线", "收劲扶稳"])("压住一招后可选%s，保留正式擂台与旧拆招，不结算奖励", async choice => {
  const state = choice === "送他过线" ? sword : after;
  const original = structuredClone(state);
  const locked = ref(false);
  const host = document.createElement("div");
  const command = vi.fn();
  const app = createApp({ render: () => h(ArenaYard, {
    game:state, locked:locked.value, onObserve:command, onFlag:command, onRace:command,
  }) });
  const button = (name:string) => [...host.querySelectorAll("button")].find(b =>
    (b.getAttribute("aria-label") ?? b.textContent)?.includes(name))!;
  const click = async (name:string) => { button(name).click(); await nextTick(); };
  vi.useFakeTimers();
  try {
    app.mount(host);
    await click("与巩砚叙旧");
    await click("搭一手");
    expect(button("稍等半步")).toBeDefined();
    await click(gong(state)!.label);
    expect(host.textContent).toContain("一招定步");
    expect(host.querySelector(".rival")?.getAttribute("data-pose")).toBe("step");
    locked.value = true;
    await nextTick();
    expect(button(choice).disabled).toBe(true);
    locked.value = false;
    await nextTick();
    await click(choice);
    await vi.advanceTimersByTimeAsync(800);
    expect(host.textContent).toContain(choice === "送他过线" ? "两脚都出了线" : "白线一丝未乱");
    expect(host.querySelector(".rival")?.getAttribute("data-pose")).toBe("talk");
    expect(host.querySelector(".actions button")?.textContent).toContain("回看擂台");
    await click("回看擂台");
    expect(host.textContent).toContain("邱星罗");
    expect(command).not.toHaveBeenCalled();
    expect(state).toEqual(original);
  } finally { app.unmount(); vi.useRealTimers(); }
});
