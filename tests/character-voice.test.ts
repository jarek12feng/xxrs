import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch, migrateSave } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { eventSpeech } from "../src/presentation/dialogue/event-speech";
import { socialConversation } from "../src/social-conversation";
import { companionSpeech } from "../src/foundation-journey/companion-speech";
import { recognitionView } from "../src/recognition/view";
import { northernVoices } from "../src/nascent-journey/war/dialogue";
import { endHe } from "../src/nascent-journey/fourth/story";
import { pactCompany } from "../src/secret-pact/pact-company";
import { ceremonyOpening, covenantMeal } from "../src/nascent-soul/occasion-conversations";

function adult(gender: "male" | "female") {
  const s = createCultivator("江篱", "wood", 1, "insightful", gender);
  s.age = 217;
  s.month = 25;
  s.realm = 1;
  s.herbs = 20;
  s.story.stage = "resolved";
  s.story.choice = "gift";
  s.story.luchi = "foundation";
  return s;
}

it("初识时借阅同一卷旧书，绘图的人认岔路，修灯的人认阵纹", () => {
  for (const gender of ["male", "female"] as const) {
    const s = adult(gender);
    s.social.met = true;
    s.social.metMonth = s.month;
    s.social.answers.meet = "share";
    expect(socialConversation(s).join("")).toContain(gender === "male" ? "槐树" : "阵纹");
    s.realm = 2;
    expect(socialConversation(s).join("")).toContain("前辈");
    s.realm = 3;
    s.nascentSoul.emerged = true;
    s.social.bonded = true;
    expect(socialConversation(s).join("")).toContain("结了婴");
    expect(socialConversation(s).join("")).not.toMatch(/娘子|夫君|前辈/);
  }
});

it("尹照川初遇看境界，包扎后接住眼前的事，熟悉后不因对方结丹改口称前辈", () => {
  const first = dispatch(adult("female"), { type: "visit", id: "visit" });
  expect(eventSpeech(first)?.lines.join("")).toContain("道友");
  const advanced = { ...first, realm: 2 as const };
  expect(eventSpeech(advanced)?.lines.join("")).toContain("前辈");
  const help = { type: "choose", instanceId: first.social.scene!.id, option: "help" } as const;
  const met = dispatch(first, { ...help, id: "help" });
  const response = actionReceipt(first, met, help)?.person;
  expect(socialConversation(met).join("")).toContain("裹了伤");
  expect(response?.name).toBe("尹照川");
  expect(response?.response).toContain("划破");
  expect(response?.response).not.toMatch(/认药|槐树/);
  const walk = dispatch(met, { type: "outing", outing: "walk", id: "walk" });
  const friend = migrateSave(dispatch(walk, { ...help, instanceId: walk.social.scene!.id, option: "care", id: "care" }));
  expect(socialConversation(friend).join("")).toContain("药工");
  friend.realm = 2;
  expect(socialConversation(friend).join("")).toContain("结丹");
  expect(socialConversation(friend).join("")).not.toMatch(/前辈|娘子/);
  friend.social.bonded = true;
  expect(socialConversation(friend).join("")).not.toContain("娘子");
  friend.foundationJourney.bond = "covenant";
  expect(socialConversation(friend).join("")).toContain("娘子");
});

it("苏婉宁按已知的结丹消息说话，旧友、相许、道侣与解除关系分开", () => {
  const s = adult("male");
  s.social.met = true;
  s.social.metMonth = 20;
  s.foundationJourney.reunion = true;
  s.social.answers.pledge = "friends";
  s.social.affection = 100;
  const greet = () => socialConversation(s).join("");
  expect(greet()).toContain("老朋友");
  s.realm = 2;
  expect(greet()).not.toContain("都是金丹");
  s.goldenStory.companionGoldenAt = 24;
  s.goldenStory.companionConfirmedAt = 25;
  s.goldenStory.companionLetters = [4];
  expect(greet()).toContain("都是金丹");
  s.social.answers.pledge = "yes";
  s.social.bonded = true;
  expect(greet()).toContain("想来见你");
  expect(greet()).not.toContain("夫君");
  s.foundationJourney.bond = "covenant";
  expect(greet()).toContain("夫君");
  expect(companionSpeech(s)).toContain("夫君");
  s.realm = 3;
  s.nascentSoul.emerged = true;
  s.nascentSoul.celebration = "formal";
  s.nascentSoul.guests = ["苏婉宁"];
  expect(ceremonyOpening(s, "苏婉宁")).toContain("夫君");
  s.nascentJourney.fourth = { accepted: 20, invitation: "oath", tie: "beloved", tide: "seize", end: "keep" };
  expect(greet()).toContain("渡房");
  expect(ceremonyOpening(s, "苏婉宁")).not.toContain("夫君");
  s.nascentSoul.ceremony = "married";
  expect(covenantMeal(s)?.opening).toContain("留了饭");
  expect(covenantMeal(s)?.choices[0]?.speech).toContain("渡房");
  s.nascentSoul.ceremony = "none";
  delete s.nascentJourney.fourth;
  s.ties = { choice: "release", voyage: { start: 20, route: "married" } };
  expect(greet()).toContain("贺崇");
  expect(greet()).not.toContain("夫君");
  expect(ceremonyOpening(s, "苏婉宁")).not.toContain("夫君");
});

it("同一位修士回山，师长和管事称呼不同，功行有成后不再只说入门话", () => {
  const s = adult("male");
  const greet = () => recognitionView(s).speech;
  s.journey.branch = "dan";
  s.realm = 0;
  expect(greet()).toContain("调匀");
  s.realm = 1;
  expect(greet()).toContain("搭个脉");
  s.realm = 2;
  expect(greet()).toContain("金丹");
  s.journey.branch = "jian";
  expect(greet()).toContain("师弟");
  s.journey.branch = "none";
  expect(greet()).toContain("前辈");
  s.realm = 3;
  s.journey.branch = "dan";
  expect(greet()).toContain("请教");
});

it("同一个贺崇记得谁先翻脸、谁肯让简，北桥也分清盟友和敌手", () => {
  const s = adult("male");
  const p = s.secretPact;
  expect(pactCompany(p)[0]?.speech).toContain("在下澄渊宗贺崇");
  p.site = "zhaoxuan";
  p.stage = "betrayed";
  p.aggressor = "player";
  expect(pactCompany(p)[1]?.speech).toContain("自己拿");
  expect(northernVoices(s).voice).toContain("信了你");
  p.aggressor = "rival";
  expect(pactCompany(p)[1]?.speech).toContain("收剑");
  expect(northernVoices(s).voice).toContain("照样会抢");
  p.aggressor = "none";
  p.outcome = "yield";
  expect(northernVoices(s).voice).toContain("多谢");
  const f = { accepted: 20, invitation: "oath", tie: "captain", tide: "hold" } as const;
  expect(endHe({ ...f, end: "share" })).toContain("守");
  expect(endHe({ ...f, end: "keep" })).toContain("休想");
});
