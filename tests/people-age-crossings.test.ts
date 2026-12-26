import { expect, it } from "vitest";
import { createGame, type State } from "../src/core";
import { acquaintances } from "../src/timeline/people";
import { lifeAt, lives, rulerHandover } from "../src/timeline/cultivators";
import { chair, gateKeeper, warden } from "../src/timeline/council";
import { retreatNews } from "../src/timeline/retreat-years";
import { oldWitness, luAtPost, luPostCopy, yuKeepsRuler, queRemaining } from "../src/nascent-journey/people-history";
import { rulerSpeech } from "../src/nascent-journey/witness-scenes";
import { pupilAt, pupils } from "../src/nascent-journey/pupils";

const row = (s: State, name: string) => acquaintances(s).find(r => r.name === name);
const base = () => createGame("沈行舟", "sword", 127, "perceptive", "male");

it.each(Object.entries(lives))("%s 的入道、进境、寿终与横死均以发生月为界", (_, life) => {
  for (const [year, realm, note] of life.steps) {
    const at = year * 12;
    expect(lifeAt(life, at - 1).history.join("")).not.toContain(note);
    for (const month of [at, at + 1]) {
      expect(lifeAt(life, month)).toMatchObject({
        stage: ["炼气", "筑基", "金丹", "元婴"][realm], age: life.initialAge + year, record: note, gone: false,
      });
    }
  }
  const last = life.end - 1;
  expect(lifeAt(life, last).gone).toBe(false);
  const terminal = lifeAt(life, life.end);
  expect(terminal.gone).toBe(true);
  expect(lifeAt(life, life.end + 1)).toEqual(terminal);
  const loss = { month: life.steps[0]![0] * 12 + 1, cause: "战亡" };
  expect(lifeAt(life, life.end, loss)).toEqual(lifeAt(life, loss.month, loss));
  expect(lifeAt(life, life.end, loss).history).toHaveLength(1);
});

it("旧议席、界闸与两宗守阵人各按自己的交接期改称", () => {
  const s = base();
  for (const [at, read, before, after] of [
    [350 * 12, chair, "叶问苓", "衡璇掌图使"],
    [lives.gu.end, (g: State) => warden(g, false).name, "顾沧遥", "澄渊守阵使"],
    [lives.frost.end, (g: State) => warden(g, true).name, "纪闻霜", "照霜守阵使"],
    [lives.shen.end, gateKeeper, "沈渡虚", "界闸印灵"],
  ] as const) {
    for (const offset of [-1, 0, 1]) {
      s.month = at + offset;
      expect(read(s)).toBe(offset < 0 ? before : after);
    }
  }
});

it.each(["foundation", "companion", "distant"] as const)("陆迟 %s 四种读信进度不改变当值期限和是否同行", route => {
  const s = base();
  s.adventure.step = "done";
  s.story.luchi = route;
  s.story.choice = route === "foundation" ? "gift" : "self";
  const end = route === "foundation" ? lives.luFoundation.end : lives.lu.end;
  for (const start of [600, 800, end - 5, end + 1]) {
    for (const page of ["first", "read", "answered", "closed"] as const) {
      s.nascentJourney.people = { postDeliveredAt: start,
        memories: page === "first" ? [] : ["post"],
        luReply: page === "closed" || page === "answered" ? page : undefined };
      for (const offset of [0, 11, 12, 13, 252]) {
        s.month = start + offset;
        const present = route !== "distant" && offset <= 12 && s.month < end;
        expect(luAtPost(s)).toBe(present);
        expect(luPostCopy(s).action[0].includes("陆迟")).toBe(present);
        expect(/当值|代收席/.test(row(s, "陆迟")!.status)).toBe(present);
        if (route === "distant") {
          expect(oldWitness(s, "post")).not.toMatch(/陪母亲过冬|裁信刀|听潮剑|交班已有/);
          expect(row(s, "陆迟")?.cultivation).toBeUndefined();
        }
      }
    }
  }
});

it("郁青的两年值尺不越过交尺入山，旧信不能补出一次在场的重逢", () => {
  const s = base();
  Object.assign(s.adventure.road, { met: true, map: true, surveyed: true });
  s.foundationJourney.sister = "reunited";
  for (const start of [600, 800, rulerHandover - 5, rulerHandover, lives.yu.end]) {
    s.nascentJourney.people = { sisterReunitedAt: start };
    for (const offset of [0, 4, 5, 23, 24, 25, 264]) {
      s.month = start + offset;
      const present = s.month < rulerHandover && offset <= 24;
      expect(yuKeepsRuler(s)).toBe(present);
      expect(/掌尺/.test(row(s, "郁青")!.status)).toBe(present);
      if (!present) expect(rulerSpeech(s)).not.toMatch(/我姐|我徒弟/);
      if (start >= rulerHandover) expect(oldWitness(s, "ruler")).not.toMatch(/年前的|我姐/);
    }
  }
});

it.each(["blade", "spring", "breath"] as const)("%s 授业后一年、二十年、八十年，现场与人物簿同步换代", form => {
  const s = base(), p = pupils[form];
  s.nascentJourney.oldSites = { readings: {}, lessons: { first: { form, choice: "teach" }, taughtAt: 1500 } };
  for (const year of [1, 20, 80]) for (const offset of [-1, 0, 1]) {
    const months = year * 12 + offset;
    s.month = 1500 + months;
    const text = months < 12 ? p.newHand : months < 240 ? p.practising : months < 960 ? p.master : p.heirs;
    expect(pupilAt(s)?.stage).toBe(text);
    expect(row(s, p.name)?.trace).toBe(pupilAt(s)?.text);
    expect(retreatNews(s, 1).some(r => r.person === p.name)).toBe(offset === 0);
  }
});

it("阙行舟得药只延寿一次，临终、寿尽与遗物分别呈现", () => {
  const s = base();
  s.nascentJourney.people = { trail: "tracks" };
  for (const shared of [false, true]) {
    if (shared) s.nascentJourney.valley.outcome = "shared";
    for (const left of [241, 240, 1, 0, -1]) {
      s.month = (shared ? 440 : 380) * 12 - left;
      expect(queRemaining(s)).toBe(left);
      expect(row(s, "阙行舟")?.status).toBe(left <= 0 ? "寿尽" : left <= 240 ? "寿元将尽" : "药谷旧识");
      expect(retreatNews(s, 1).some(r => r.person === "阙行舟")).toBe(left === 0);
    }
  }
});
