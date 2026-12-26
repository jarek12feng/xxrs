import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";
import { oldFriendAt } from "../src/qi-journey/people";
import { contestPeer } from "../src/sect-contest/peers";
import { freshSectContest } from "../src/sect-contest/state";
import {
  outgoingLetter,
  personalReplies,
  type WriteAction,
} from "../src/correspondence/personal";
import {
  covenantChoiceText,
  covenantCeremonyText,
  type CovenantChoice,
} from "../src/nascent-soul/covenant";
import { scenes } from "../src/outer-sea/beacon/story";
import { opening, finalLine } from "../src/nascent-journey/ruan/story";
import type { State } from "../src/world";

it("许照岚和裴铸遇见筑基陌客会行礼，旧识重逢则各有话说", () => {
  const s = createCultivator("林溪", "wood", 42);
  const greet = (who: "smith" | "scout") =>
    oldFriendAt(s, who, 30).speechTurns.join("");
  expect(greet("smith")).toContain("铜屑");
  expect(greet("scout")).toContain("泉谷");
  s.realm = 1;
  expect(greet("smith")).toContain("前辈");
  expect(greet("scout")).toContain("前辈");
  s.qiJourney.people.smith = s.qiJourney.people.scout = true;
  expect(greet("smith")).toContain("碰一盏");
  expect(greet("scout")).toContain("岔水");
  expect(greet("scout") + greet("smith")).not.toContain("前辈");
});

it("内比三人各有牵挂，下一届接得上各自的旧话", () => {
  const t = freshSectContest();
  for (const [first, later] of [
    ["领队", "栈道"],
    ["数岔", "没数"],
    ["第三剑", "收剑"],
  ] as const) {
    t.edition = 1;
    const original = contestPeer(t)!;
    expect(original.greeting).toContain(first);
    t.edition = 2;
    const next = contestPeer(t)!;
    expect(next.name).toBe(original.name);
    expect(next.greeting).toContain(later);
    expect(next.opening).not.toBe(original.opening);
    t.results.push("loss");
  }
});

function letter(
  s: State,
  recipient: WriteAction["recipient"],
  topic: WriteAction["topic"],
) {
  const sent = outgoingLetter(s, { kind: "write", recipient, topic });
  const later = {
    ...s,
    month: s.month + 1,
    correspondence: { ...s.correspondence, letters: [sent] },
  };
  return personalReplies(later)[0]!;
}

it("叶照未落款不冒认同行，苏婉宁只在结契后称夫君，转述不替本人证实归期", () => {
  const s = goldenLateCheckpoint();
  const ye = structuredClone(s);
  ye.realm = 1;
  ye.secretPact.stage = "declined";
  expect(letter(ye, "ye", "greeting").body).toContain("还没在同探帖上");
  ye.secretPact.stage = "promised";
  expect(letter(ye, "ye", "greeting").body).toContain("照约");
  s.social.bonded = true;
  s.foundationJourney.bond = "promised";
  expect(letter(s, "su", "greeting").body).toContain("纸翻了个面");
  s.foundationJourney.bond = "covenant";
  expect(letter(s, "su", "greeting").body).toContain("夫君");
  s.social.answers.pledge = "friends";
  expect(letter(s, "su", "greeting").body).not.toContain("夫君");
  s.friendJourney.facts = [
    {
      id: "returned",
      occurredAt: s.month - 1,
      learnedAt: s.month,
      confirmedAt: null,
    },
  ];
  const hearsay = letter(s, "su", "inquiry");
  expect(hearsay.body).toContain("船上传话");
  expect(hearsay.body).not.toMatch(/得知于|核验|我回来了|擦破|灵草/);
  s.friendJourney.facts.push({
    id: "resting",
    occurredAt: s.month,
    learnedAt: s.month,
    confirmedAt: null,
  });
  expect(letter(s, "su", "inquiry").body).toContain("擦破");
  s.friendJourney.suppliedAt = s.month - 2;
  expect(letter(s, "su", "inquiry").body).toContain("灵草");
}, 30000);

it("灯下八个回答分人写，话中不串用另一人的故事", () => {
  const su = createCultivator("柳舟", "wood", 42, "insightful", "male");
  const yin = createCultivator("柳舟", "wood", 42, "insightful", "female");
  const choices: CovenantChoice[] = [
    { kind: "covenant", topic: "meeting", choice: "remember" },
    { kind: "covenant", topic: "meeting", choice: "listen" },
    { kind: "covenant", topic: "form", choice: "friends" },
    { kind: "covenant", topic: "form", choice: "quiet" },
    { kind: "covenant", topic: "token", choice: "map" },
    { kind: "covenant", topic: "token", choice: "cord" },
    { kind: "covenant", topic: "promise", choice: "return" },
    { kind: "covenant", topic: "promise", choice: "letters" },
  ];
  for (const choice of choices) {
    const a = covenantChoiceText(su, choice);
    const b = covenantChoiceText(yin, choice);
    expect(a).not.toMatch(/尹照川|修单/);
    expect(b).not.toMatch(/苏婉宁|量水/);
    const reply = (text: string) =>
      [...text.matchAll(/“([^”]+)”/g)].at(-1)?.[1];
    expect(reply(a)).toBeTruthy();
    expect(reply(b)).toBeTruthy();
    expect(reply(a)).not.toEqual(reply(b));
  }
});

it("再议、暂缓和续约各自接得上两个人的习惯", () => {
  const su = createCultivator("柳舟", "wood", 42, "insightful", "male");
  const yin = createCultivator("柳舟", "wood", 42, "insightful", "female");
  expect(covenantCeremonyText(su, "discuss")).toContain("别翻");
  expect(covenantCeremonyText(yin, "discuss")).toContain("修阵");
  expect(covenantCeremonyText(su, "defer")).toContain("等下回见了苏婉宁");
  su.social.met = true;
  su.social.metMonth = su.month;
  su.foundationJourney.whereabouts = "home";
  expect(covenantCeremonyText(su, "defer")).toContain("再等等");
  expect(covenantCeremonyText(yin, "defer")).toContain("送你一程");
  for (const s of [su, yin]) {
    s.realm = 3;
    s.nascentSoul.emerged = true;
    expect(covenantCeremonyText(s, "discuss")).not.toMatch(/还没闭关|这次长关/);
    s.nascentSoul.covenant.promise = "letters";
  }
  expect(covenantCeremonyText(su, "renew")).toContain("夫君");
  expect(covenantCeremonyText(yin, "renew")).toContain("娘子");
});

it("闻苇两种问责后的态度不同，叶问苓不念界面数值", () => {
  const s = createCultivator("林溪", "wood", 42);
  s.outerSea.lamp = {
    foundAt: 0,
    heard: true,
    seal: true,
    rope: true,
    rescue: "haul",
    evidence: true,
    hearing: "question",
    verdict: "family",
  };
  const voice = (speaker: string) =>
    scenes(s, false, false).find(([who]) => who === speaker)?.[1];
  expect(voice("闻苇")).toContain("摇桨");
  expect(voice("叶问苓")).toContain("照暗流");
  expect(voice("叶问苓")).not.toMatch(/神识|另加|[0-9]/);
  s.outerSea.lamp.hearing = "charge";
  expect(voice("闻苇")).toContain("自己撑船");
});

it("阮芷求教时敬称前辈，追究师父死因时直问下手的人", () => {
  const s = createCultivator("林溪", "wood", 42);
  expect(opening.storm).toContain("前辈，您");
  expect(opening.betray).not.toContain("前辈");
  s.nascentJourney.ruan = { opened: 1, end: "admit" };
  expect(finalLine(s)).toContain("休想");
});
