// @vitest-environment happy-dom
import { createApp, h, nextTick, ref, shallowRef } from "vue";
import { beforeAll, expect, it, vi } from "vitest";
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { duelIntent } from "../src/social";
import { foundationStep } from "../tools/foundation-playthrough";
import { peerRace, raceMemories } from "../src/arena/peer-race";
import SocialPanel from "../src/SocialPanel.vue";

function contest(crossing: boolean) {
  let s = createGame("周映溪", "wood", 42, "insightful", "male");
  let seq = 0;
  function send(i: Intent) {
    const n = dispatch(s, { ...i, id: "contest-" + (++seq) });
    if (n === s || seq > 600) throw Error(i.type);
    s = n;
  }
  while (s.qi < 120 || (crossing && foundationStep(s).type !== "break")) send(foundationStep(s));
  for (const round of [1, 2]) {
    send(round === 1 && !crossing ? { type: "arenaScout", flag: true } : { type: "arenaScout" });
    send({ type: "arenaStart" });
    while (s.social.arena.duel) send({ type: "arenaTurn", stance: duelIntent(s)! });
  }
  expect(s.social.arena.wins).toBe(2);
  const target = s.month + (crossing ? 17 : 16);
  while (crossing && s.realm === 0) send(foundationStep(s));
  while (s.month < target || s.pending)
    send(s.pending ? foundationStep(s) : { type: "advance", activity: "work", months: 1 });
  expect(validState(s)).toBe(true);
  return s;
}

let spring: State, bridge: State, ford: State;
beforeAll(() => {
  spring = contest(false);
  bridge = contest(true);
  ford = dispatch(bridge, {type:"arenaRace", race:"bridge", move:"wait", id:"bridge-taken"});
  for (let i=0; i<150 && peerRace(ford)?.id !== "ford"; i++)
    ford = dispatch(ford, { ...(ford.pending ? foundationStep(ford) : { type:"advance", activity:"work", months:1 } as const), id:"towards-ford-" + i });
  expect(validState(ford)).toBe(true);
});

it.each(["player", "peer"] as const)("擂台独立争夺，最后一月、跨筑基与古渡再会皆可让%s得手", async owner => {
  vi.useFakeTimers();
  try {
    for (const initial of [spring, bridge, ford]) {
      const race = peerRace(initial)!;
      expect([initial.realm, race.id, race.remaining]).toEqual(initial === spring ? [0, "spring", 1] : initial === bridge ? [1, "bridge", 18] : [1, "ford", 60]);
      const game = shallowRef(initial);
      const locked = ref(false);
      const onAct = vi.fn((intent: Intent) => {
        game.value = dispatch(game.value, { ...intent, id: "race-ui" });
      });
      const host = document.createElement("div");
      const mount = () => {
        const app = createApp({render:() => h(SocialPanel, { game:game.value, busy:locked.value, running:false, mode:"arena", onAct })});
        app.mount(host);
        return app;
      };
      const button = (label: string) => [...host.querySelectorAll("button")].find(b =>
        (b.getAttribute("aria-label") ?? b.textContent)?.includes(label))!;
      const click = async (label: string) => { button(label).click(); await nextTick(); };
      let app = mount();
      try {
        if (initial === spring) {
          await click("与巩砚叙旧");
          await click("去看" + race.title);
        } else {
          expect(button(race.title).getAttribute("aria-pressed")).toBe("false");
          await click(race.title);
        }
        expect(host.querySelector(".race-stage .rival")?.getAttribute("data-pose")).toBe("talk");
        expect(host.querySelector(".race-stage .rival")?.getAttribute("data-stage")).toBe(initial === ford ? "foundation" : "qi");
        await click("暂不争");
        expect(onAct).not.toHaveBeenCalled();
        await click(race.title);
        expect(host.querySelector(".choices")).toBeNull();
        await click("细看");
        expect(host.textContent).toContain(race.clue);
        expect(host.querySelector(".race-stage .rival")?.getAttribute("data-pose")).toBe("step");
        const choice = race.choices.find(c => {
          const after = dispatch(initial, { type:"arenaRace", id:"check", race:race.id, move:c.id });
          return raceMemories(after).some(m => m.id === race.id && m.owner === owner);
        })!;
        locked.value = true;
        await nextTick();
        expect(button(choice.label).disabled).toBe(true);
        locked.value = false;
        await nextTick();
        button(choice.label).click();
        button(choice.label).click();
        await nextTick();
        expect(onAct).toHaveBeenCalledExactlyOnceWith({ type:"arenaRace", race:race.id, move:choice.id });
        const memory = raceMemories(game.value).find(m => m.id === race.id)!;
        expect(host.textContent).toContain(memory.line);
        expect(host.querySelector(".race-stage")?.getAttribute("data-owner")).toBe(owner);
        expect(host.querySelector(".choices")).toBeNull();
        await vi.advanceTimersByTimeAsync(1400);
        expect(host.querySelector(".race-stage .rival")?.getAttribute("data-pose")).toBe("idle");
        app.unmount();
        game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
        app = mount();
        await click("争缘旧事");
        expect(host.textContent).toContain(memory.line);
        expect(host.querySelector(".race-stage .rival, .choices")).toBeNull();
      } finally { app.unmount(); }
    }
  } finally { vi.useRealTimers(); }
});

it("灵草已满时三手一起锁定，仍能观察、退出，不泄露答案", async () => {
  const game = { ...spring, herbs:1e9 };
  const host = document.createElement("div");
  const app = createApp({render:() => h(SocialPanel, { game, busy:false, running:false, mode:"arena" })});
  app.mount(host);
  try {
    for (const label of ["石涧春眼", "细看泉眼"]) {
      [...host.querySelectorAll("button")].find(b => b.textContent?.includes(label))!.click();
      await nextTick();
    }
    expect(host.textContent).toContain("资源超过可保存上限");
    const choices = [...host.querySelectorAll<HTMLButtonElement>(".choices button")];
    expect(choices).toHaveLength(3);
    expect(choices.every(b => b.disabled)).toBe(true);
    expect(host.querySelector<HTMLButtonElement>(".race-controls button.return")?.disabled).toBe(false);
  } finally { app.unmount(); }
});

it("从山下的争缘现场直达当期机缘，暂不争可回普通擂台", async () => {
  const host = document.createElement("div");
  const app = createApp(SocialPanel, { game:spring, busy:false, running:false, mode:"arena", initialRace:true });
  app.mount(host);
  try {
    expect(host.querySelector(".race-stage")?.textContent).toContain("细看泉眼");
    const leave = [...host.querySelectorAll("button")].find(b=>b.textContent?.includes("暂不争"));
    leave!.click();
    await nextTick();
    expect(host.querySelector(".race-stage")).toBeNull();
    expect(host.querySelector(".arena-yard")).not.toBeNull();
  } finally { app.unmount(); }
});

it("断桥失手后旧事仍可读，点渡工才进现场，离开不改赛果", async () => {
  const game = dispatch(bridge, {type:"arenaRace", race:"bridge", move:"hold", id:"lost"});
  const host=document.createElement("div");
  const onAct=vi.fn();
  const app=createApp(SocialPanel,{game,busy:false,running:false,mode:"arena",onAct});
  const click=async(name:string)=>{
    [...host.querySelectorAll("button")].find(b=>b.textContent?.includes(name))!.click();
    await nextTick();
  };
  app.mount(host);
  try{
    await click("争缘旧事");
    expect(host.textContent).toContain("纸被水打透");
    await click("渡工招手");
    await click("细看墩下水纹");
    expect(host.textContent).toContain("筑基 · 分水提缆");
    await click("看争缘旧事");
    expect(host.textContent).toContain("纸被水打透");
    expect(onAct).not.toHaveBeenCalled();
  } finally { app.unmount(); }
});
