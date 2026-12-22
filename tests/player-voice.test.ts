import { wenTitle, jiTitle } from "../src/recognition/mentors";
import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import {
  outgoingLetter,
  type PersonalTopic,
} from "../src/correspondence/personal";
import { playerSalutation } from "../src/recognition/greeting";
import { meetReply } from "../src/companion-voice";
import { reply } from "../src/nascent-journey/war/dialogue";
import { answerRuan } from "../src/nascent-journey/ruan/player";
import { courtReply } from "../src/nascent-journey/hearing/player";
import { sideReply } from "../src/foundation-journey/side-reply";
import { firstRosterEnds } from "../src/timeline/first-roster";
import { pilotReply } from "../src/lizhao/aman/story";
import { tieReply } from "../src/ties/player";
import { fourthReply } from "../src/nascent-journey/fourth/player";

const hero = () => createCultivator("柳舟", "wood", 42, "insightful", "male");

it("同一弟子进境后仍敬重教习，见管事和陌生修士另有口吻", () => {
  const s = hero();
  for (const branch of ["dan", "jian", "none"] as const) {
    s.journey.branch = branch;
    const voices = ([0, 1, 2, 3] as const).map((realm) => {
      s.realm = realm;
      return playerSalutation(s);
    });
    if (branch === "none") {
      expect(voices[0]).toContain("您");
      expect(voices[2]).toContain("大伙儿");
    } else {
      expect(voices[0]).toContain("弟子");
      expect(voices[3]).toContain("您");
    }
    expect(new Set(voices).size).toBeGreaterThanOrEqual(3);
  }
  for (const gender of ["male", "female"] as const) {
    s.social.gender = gender;
    s.realm = 1;
    expect(meetReply(s, "help")).toContain("道友");
    s.realm = 2;
    expect(meetReply(s, "help")).not.toContain("道友");
  }
});

it("给叶照和苏婉宁的四种信分别写，分开不越界，已经寄出的信不变", () => {
  const s = hero();
  s.realm = 1;
  const post = (recipient: "su" | "ye", topic: PersonalTopic = "greeting") =>
    outgoingLetter(s, { kind: "write", recipient, topic });
  for (const topic of ["greeting", "inquiry", "later", "invite"] as const)
    expect(post("su", topic).body).not.toBe(post("ye", topic).body);
  expect(post("ye").body).toContain("叶道友");
  s.secretPact.stage = "promised";
  expect(post("ye").body).toContain("咱们约在");
  s.secretPact.stage = "resolved";
  s.secretPact.aggressor = "player";
  expect(post("ye").body).toContain("我先伸手");
  s.secretPact.aggressor = "rival";
  expect(post("ye").body).toContain("替我守着退路");
  s.social.bonded = true;
  const early = post("su");
  expect(early.body).toContain("见上一面");
  s.foundationJourney.bond = "covenant";
  for (const topic of ["greeting", "inquiry", "later", "invite"] as const) {
    const body = post("su", topic).body;
    expect(body).toMatch(/^婉宁，/);
    expect(body).not.toContain("娘子");
  }
  expect(post("su").body).toContain("收功");
  s.ties = { choice: "release" };
  expect(post("su").body).toContain("苏道友");
  expect(early.body).toContain("见上一面");
});

it("回来交还行牌，主角不会再向师门报喜", () => {
  const s = hero();
  s.journey.branch = "dan";
  s.realm = 2;
  s.recognition.deferred = true;
  s.recognition.appointments.push({
    tier: 1,
    affiliation: "dan",
    month: s.month,
  });
  expect(playerSalutation(s)).toContain("行牌");
  expect(playerSalutation(s)).not.toContain("结丹");
});

it("雪线上见证人换班后，主角不把掌药人当作温蘅本人", () => {
  const s = hero();
  s.foundationJourney.sides.snow = { step: 3, outcome: "protect" };
  s.month = firstRosterEnds - 1;
  expect(sideReply(s, "snow")).toContain("您");
  s.month++;
  expect(sideReply(s, "snow")).toContain("你拿绳头");
});

it("阮芷追查师父死因，未选认责不提前作供", () => {
  const s = hero();
  s.realm = 3;
  s.nascentSoul.thunder.cleared = true;
  s.ties = { loss: { at: 1, cause: "storm" } };
  expect(answerRuan(s, "ruanTrace")).toContain("拖累");
  s.ties.loss!.cause = "betray";
  expect(tieReply(s, "deliver")).toContain("我手里");
  expect(answerRuan(s, "ruanTrace")).not.toContain("拖累");
  expect(answerRuan(s, "ruanAdmit")).toContain("能收手");
  s.nascentJourney.ruan = { opened: 1, end: "part" };
  expect(courtReply(s, "issueRuling")).not.toContain("交印以后");
  s.nascentJourney.ruan.end = "admit";
  expect(courtReply(s, "issueRuling")).toContain("交印以后");
});

it("北台和第四舟的主角接话记得谁先毁约、是否有旧情", () => {
  const s = hero();
  s.nascentJourney.war = {
    origin: "thunder",
    at: s.month,
    claims: {},
    losses: {},
  };
  s.secretPact.aggressor = "player";
  expect(reply(s, "challengeHe")).toContain("我先毁");
  expect(fourthReply(s, "signTogether")).toContain("失信");
  s.secretPact.aggressor = "rival";
  expect(reply(s, "challengeHe")).toContain("照玄府");
  expect(fourthReply(s, "signTogether")).not.toContain("失信");
  expect(reply(s, "honorHe")).toContain("苏道友");
  s.ties = { choice: "release" };
  expect(reply(s, "honorHe")).toContain("婉宁");
});

it("送还旧缆后，阿满教打活结和用药汁浸缆仍可分开", () => {
  const s = hero();
  expect(pilotReply(s)).not.toContain("你娘");
  s.conclave.bell = { entered: 1, choice: "send" };
  s.lizhao.pilot = "herb";
  expect(pilotReply(s)).toContain("草药");
  s.lizhao.pilot = "knot";
  expect(pilotReply(s)).toContain("教教我");
});

it("记名师承按入门次序区分本师与同门长辈，散修称前辈", () => {
  const s = hero();
  for (const [branch, wen, ji] of [
    ["dan", "师父", "季师伯"],
    ["jian", "温师叔", "师父"],
    ["none", "温前辈", "季前辈"],
  ] as const) {
    s.journey.branch = branch;
    s.month = firstRosterEnds - 1;
    for (const realm of [0, 1, 2, 3] as const) {
      s.realm = realm;
      expect(wenTitle(s)).toBe(wen);
      expect(jiTitle(s)).toBe(ji);
      if (branch !== "none") expect(playerSalutation(s)).toContain("师父");
    }
    s.foundationJourney.sides.snow = { step: 3, outcome: "public" };
    expect(sideReply(s, "snow")).toContain(ji);
    s.foundationJourney.sides.snow.outcome = "protect";
    expect(sideReply(s, "snow")).toContain(wen);
    s.month = firstRosterEnds;
    expect(sideReply(s, "snow")).not.toContain(wen + "，");
  }
});
