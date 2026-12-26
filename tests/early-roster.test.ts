import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { luchiView } from "../src/characters";
import { lives, rulerHandover } from "../src/timeline/cultivators";
import { roadGoal, runRoad, passEcho } from "../src/road";
import { readArrayTag, escortStory } from "../src/expedition/content";
import { expeditionResolution, expeditionMistEcho } from "../src/expedition/resolution";
import { firstRosterEnds } from "../src/timeline/first-roster";
import { recognitionView } from "../src/recognition/view";
import { wenTitle, jiTitle } from "../src/recognition/mentors";
import { currentRival, rivals } from "../src/social";
import { qiEnd } from "../src/arena/peer-dates";
import { flagNotice } from "../src/arena/escort-flag";
import { contestInvitation, contestPeer } from "../src/sect-contest/peers";
import { freshSectContest } from "../src/sect-contest/state";
import { ringsideRumour } from "../src/arena/rumours";
import { returningPeers } from "../src/arena/peers";
import { trialBoard } from "../src/world-ambition";
import { battleSpeech } from "../src/combat-dialogue";
import { oldFriendAt, personError, settlePerson } from "../src/qi-journey/people";
import { scoutReturn } from "../src/foundation-journey/scout-return";

function at(month: number) {
  const s = createCultivator("陆远舟", "sword", 42, "insightful", "male");
  s.age += month - s.month;
  s.month = month;
  s.adventure.step = "done";
  return s;
}

it.each([rulerHandover - 1, rulerHandover, rulerHandover + 1, lives.yu.end])("第 %i 月的图摊、药队、交接簿与三条归路由当月执尺人接应", month => {
  let s = at(month);
  s.realm = 1;
  s.herbs = 12;
  const old = month >= rulerHandover;
  const name = old ? "渡尺传人" : "郁青";
  for (const action of ["thanks", "market", "talk", "accept", "deliver", "invite"] as const) {
    const after = runRoad(s, action, "yu-" + action);
    expect(after, action).not.toBe(s);
    s = after;
    const r = s.adventure.road;
    if (action === "thanks") expect(r.result).toContain("掌药人");
    if (action === "talk" || action === "invite") expect(r.result).toContain(name);
    if (old) expect(r.result + roadGoal(s)).not.toMatch(/郁青|温蘅/);
  }
  expect(readArrayTag(s).includes("我姐姐")).toBe(!old);
  for (const i of [0, 1, 2]) expect(escortStory(s, i)).toContain(name);
  s.expedition.cleared = 3;
  s.adventure.road.passed = true;
  for (const solution of ["medicine", "sword", "array"] as const) {
    s.adventure.road.solution = solution;
    expect(passEcho(s)?.name).toBe(name);
    if (old) {
      expect(expeditionResolution(s)?.evidence).not.toMatch(/我姐/);
      expect(expeditionMistEcho(s, "share")).not.toMatch(/我姐|郁青读到/);
    }
  }
});

it.each(["companion", "foundation", "distant"] as const)("陆迟为 %s，按送达和交班月区分当值、末月、交班和遗信", relation => {
  const end = (relation === "foundation" ? lives.luFoundation : lives.lu).end;
  for (const delivery of [firstRosterEnds - 36, firstRosterEnds - 6, firstRosterEnds, end - 1, end]) {
    for (const elapsed of [0, 11, 12, 13, 252]) {
      for (const reply of [undefined, "answered", "closed"] as const) {
        const s = at(delivery + elapsed);
        s.story.luchi = relation;
        s.story.stage = "resolved";
        s.journey.maps.sea = 3;
        s.nascentJourney.people = { postDeliveredAt: delivery, luReply: reply };
        const view = luchiView(s);
        const present = relation !== "distant" && s.month < end && elapsed <= 12;
        expect(view.whereabouts.includes("当值")).toBe(present);
        expect(view.whereabouts.includes("末月")).toBe(present && elapsed === 12);
        expect(view.quote.includes("“")).toBe(present);
        if (s.month >= end) expect(view.known).toContain("已故");
        if (reply === "answered") expect(view.quote).toContain("回话");
        if (reply === "closed") expect(view.quote).not.toMatch(/一起拆|一道拆/);
      }
    }
  }
});

it.each([
  ["none", "温前辈", "季前辈", "药队管事", "药队管事"],
  ["dan", "师父", "季师伯", "温蘅", "掌药人"],
  ["jian", "温师叔", "师父", "季衡", "守门弟子"],
] as const)("%s 历四境，交接教席不改师承；在外海只收当月值守人的信", (branch, wen, ji, teacher, successor) => {
  for (const month of [firstRosterEnds - 1, firstRosterEnds, firstRosterEnds + 1, lives.ji.end, lives.wen.end]) {
    for (const realm of [0, 1, 2, 3] as const) {
      const s = at(month);
      s.realm = realm;
      s.journey.branch = branch;
      expect(wenTitle(s)).toBe(wen);
      expect(jiTitle(s)).toBe(ji);
      const view = recognitionView(s);
      expect(view.speaker).toBe(month < firstRosterEnds ? teacher : successor);
      if (branch === "none" || month >= firstRosterEnds) expect(view.salutation).not.toContain("师父");
      else expect(view.salutation).toContain("师父");
      if (realm >= 2) {
        s.outerSea.location = "ferry";
        expect(recognitionView(s).letter).toBeTruthy();
      }
    }
  }
});

it.each([0, 1, 2, 3])("炼气榜 %i 胜，届龄后只有试剑石留影，挑战、名次与奖赏不变", wins => {
  for (const month of [qiEnd - 1, qiEnd, qiEnd + 1]) {
    const s = at(month);
    s.realm = 1;
    s.social.arena.wins = wins;
    const old = month >= qiEnd;
    expect(trialBoard(s).response.includes("留影")).toBe(old);
    expect(trialBoard(s).next).toBe(rivals[wins]?.name ?? null);
    if (wins) expect(ringsideRumour(s).body.includes("留影")).toBe(old);
    if (old) expect(returningPeers(s)).toHaveLength(0);
    const rival = currentRival(s);
    const source = rivals[Math.min(2, wins)]!;
    expect(rival.story.includes("试剑石")).toBe(old);
    expect(rival.prize).toEqual(source.prize);
    expect(rival.pattern).toEqual(source.pattern);
  }
});

it.each([qiEnd - 1, qiEnd, qiEnd + 1])("第 %i 月接争旗约，留影不再亲自押车，期限仍可查", month => {
  const s = at(month);
  s.qi = 120;
  const old = month >= qiEnd;
  expect(flagNotice(s).includes("试剑石")).toBe(old);
  s.social.arena.flag = { opened: month, won: null };
  expect(flagNotice(s)).toContain("12 月");
  s.social.arena.flag.opened -= 11;
  expect(flagNotice(s)).toContain("最后一次");
  s.social.arena.flag.opened -= 1;
  expect(flagNotice(s).includes("押车归来")).toBe(!old);
});

it.each([0, 1, 2, 3])("内比旧绩 %i 胜，只有全胜才称魁首，三人重逢时不预设交手过", best => {
  const t = { ...freshSectContest(), edition: 2, best };
  expect(contestInvitation(t).includes("魁首")).toBe(best === 3);
  for (const name of ["许砚舟", "温序", "沈砺"]) {
    const peer = contestPeer(t)!;
    expect(peer.name).toBe(name);
    expect(peer.greeting + peer.opening + peer.tells.join("")).not.toMatch(/这回我|那第三剑|如故/);
    t.results.push("win");
  }
});

it("初见邱星罗不假定参加过炼气榜，交锋还在继续时不认输", () => {
  const snapshot = { id: "final", turn: 0, player: 100, enemy: 100, enemyName: "邱星罗 · 重整阵步", effect: "none" };
  for (let turn = 0; turn < 10; turn++) {
    const speech = battleSpeech({ ...snapshot, turn, effect: "discern", enemy: 99 },
      turn ? { ...snapshot, turn: turn - 1 } : null);
    if (turn === 0) expect(speech?.speaker).toBe("邱星罗");
    if (speech) expect(speech.text).not.toMatch(/再来走|记得旧阵|认输/);
  }
});

it.each([
  ["scout", "许照岚", "药谷领队", "scales", ["money", "medicine"]],
  ["smith", "裴铸", "器坊掌柜", "core", ["money", "training"]],
] as const)("%s 随药乡入谱交接，旧识、未遇和两种交付都由在场人回应", (who, original, keeper, item, options) => {
  for (const age of [120 * 12 - 1, 120 * 12, 120 * 12 + 1]) {
    const s = at(age - 14 * 12);
    s.age = age;
    s.realm = 1;
    s.qiJourney.gates = 2;
    s.qiJourney.people[item] = true;
    const successor = age >= 120 * 12;
    const speaker = successor ? keeper : original;
    expect(oldFriendAt(s, who, 10).speaker).toBe(speaker);
    expect(personError(s, item === "scales" ? "reward:scales-money" : "reward:core-money")).toContain(speaker);
    expect(settlePerson(s, `person:${who}`)).toBe(true);
    expect(s.qiJourney.last).toContain(speaker);
    for (const reward of options) {
      const after = structuredClone(s);
      const action = reward === "money" ? `reward:${item}-money` as const
        : reward === "training" ? "reward:core-training" : "reward:scales-medicine";
      expect(settlePerson(after, action)).toBe(true);
      expect(after.qiJourney.last).toContain(speaker);
      expect(after.qiJourney.people[item]).toBe(false);
      const visit = oldFriendAt(after, who, 10);
      expect(visit.speaker).toBe(speaker);
      if (successor) {
        expect(visit.speechTurns.join("")).not.toMatch(/我叫许照岚|我就是|碰一盏/);
        expect(scoutReturn(after, true)).toBeUndefined();
      }
      if (who === "scout") {
        after.herbs = 4;
        expect(settlePerson(after, "lesson:scout")).toBe(true);
        expect(after.qiJourney.last).toContain(successor ? "翻开旧册" : "交给她的蟒蜕");
      }
    }
  }
});
