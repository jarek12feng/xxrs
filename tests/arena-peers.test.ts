// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { beforeAll, expect, it, vi } from "vitest";
import { createGame, dispatch, migrateSave, validState, type State, type Intent } from "../src/core";
import { duelIntent } from "../src/social";
import { foundationStep } from "../tools/foundation-playthrough";
import { peerLesson, returningPeers } from "../src/arena/peers";
import ArenaYard from "../src/arena/ArenaYard.vue";

let won: State;
beforeAll(() => {
  let s = createGame("周映溪", "wood", 42, "insightful", "female");
  let seq = 0;
  function send(i: Intent) {
    const n = dispatch(s, { ...i, id: "peers-" + (++seq) });
    if (n === s || seq > 500) throw Error(i.type);
    s = n;
  }
  while (s.qi < 120) send(foundationStep(s));
  for (const round of [1, 2]) {
    send(round === 1 ? { type: "arenaScout", flag: true } : { type: "arenaScout" });
    send({ type: "arenaStart" });
    while (s.social.arena.duel) send({ type: "arenaTurn", stance: duelIntent(s)! });
  }
  expect(s.social.arena.wins).toBe(2);
  won = s;
});

function later(months: number) {
  let s = won;
  for (let i = 0; i < months; i++)
    s = dispatch(s, { type: "advance", activity: "work", months: 1, id: "later-" + i });
  expect(s.month).toBe(won.month + months);
  expect(validState(s)).toBe(true);
  return s;
}

it("两场各自计时，旧档无日期不臆造重逢，寿限外不召回", () => {
  expect(returningPeers(later(4))).toEqual([]);
  expect(returningPeers(later(5)).map(p => p.name)).toEqual(["巩砚"]);
  expect(returningPeers(later(11))).toHaveLength(1);
  const s = later(12);
  const peers = returningPeers(s);
  expect(peers.map(p => p.name)).toEqual(["巩砚", "裴逐风"]);
  expect(returningPeers(migrateSave(JSON.parse(JSON.stringify(s))))).toEqual(peers);
  expect(returningPeers({ ...s, age: 1200 })).toEqual([]);
  expect(returningPeers({ ...s, month: 984 })).toEqual([]);
  expect(returningPeers({ ...s, status: "dead" })).toEqual([]);
  const noFlag = structuredClone(s);
  delete noFlag.social.arena.flag;
  expect(returningPeers(noFlag)).toEqual(peers);
  noFlag.correspondence.letters = [];
  expect(returningPeers(noFlag)).toEqual([]);
  expect(peerLesson(s, peers[0]!).greeting).toContain("头旗输给你");
  const wheel = structuredClone(s);
  wheel.social.arena.flag!.opened -= 13;
  expect(peerLesson(wheel, peers[0]!).greeting).toContain("我扛旗");
  const after = later(36);
  expect(returningPeers(later(35)).map(p => p.seasoned)).toEqual([true, false]);
  expect(returningPeers(after).map(p => peerLesson(after, p).answer)).toEqual(["wait", "hold"]);
});

it("台下拆招能重试、换姿与收势，不发出登台命令或改动进度", async () => {
  const s = later(12);
  const original = structuredClone(s);
  const host = document.createElement("div");
  const command = vi.fn();
  const app = createApp({ render: () => h(ArenaYard, { game: s, locked: false, onObserve: command, onFlag: command }) });
  const click = async (label: string) => {
    [...host.querySelectorAll("button")].find(b => (b.getAttribute("aria-label") ?? b.textContent)?.includes(label))!.click();
    await nextTick();
  };
  const pose = () => host.querySelector(".peer")?.getAttribute("data-pose");
  vi.useFakeTimers();
  try {
    app.mount(host);
    await click("问巩砚");
    expect(host.textContent).toContain("下回押车");
    expect(host.querySelector(".bench img")?.getAttribute("data-pose")).toBe("talk");
    await click("再看擂台");
    for (const [name, choice, met] of [["巩砚", "沉肩站定", "脚下的石粉没散"], ["裴逐风", "抢过外线", "白线外侧"]] as const) {
      await click("与" + name + "叙旧");
      expect(pose()).toBe("talk");
      expect(host.querySelector(".conversation-dock .conversation-name")?.textContent).toBe(name);
      expect(host.querySelector(".conversation-dock .conversation-actions")?.textContent).toContain("不耗月");
      await click("搭一手");
      expect(host.querySelector(".practice .spoken-dialogue")).toBeNull();
      expect(pose()).toBe("step");
      await click("稍等半步");
      expect(host.textContent).not.toContain(met);
      await click("再拆一遍");
      await click(choice);
      expect(host.textContent).toContain(met);
      await vi.advanceTimersByTimeAsync(1250);
      expect(pose()).toBe("idle");
      await click("拱手作别");
      expect(pose()).toBe("talk");
      await click("回看擂台");
    }
    expect(command).not.toHaveBeenCalled();
    expect(s).toEqual(original);
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
});
