import promise from "../docs/nascent-people-20261120/promised-sister.json";
import family from "../docs/nascent-people-20261120/holding-father-letter.json";
import atRuler from "../docs/nascent-people-20261120/yu-at-ruler.json";
import { describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import {
  nascentJourneyQuote,
  type NascentJourneyMove,
} from "../src/nascent-journey/rules";
import {
  oldWitness,
  queRemaining,
} from "../src/nascent-journey/old-acquaintances";
import valley from "../docs/wenlan-two-banks-20261120/valley-vial.json";
import ready from "../docs/project-anchor-20261120/gate-lamp.json";
import later from "../docs/wenlan-sky-gate-20261120/gate-bottle.json";
import stay from "../docs/nascent-endings-20261120/lamp-stay.json";
import late from "../docs/nascent-voyage-20261120/normal-late.json";
import { peoplePoints } from "../src/nascent-journey/people-points";
import { peopleCopy } from "../src/nascent-journey/old-acquaintances";
import { explorationClosure } from "../src/exploration/closure";

let serial = 0;
function walk(s: State, ...actions: NascentJourneyMove[]) {
  for (const kind of actions) {
    expect(nascentJourneyQuote(s, kind).error, kind).toBe("");
    const next = dispatch(s, {
      type: "nascentJourney",
      action: { kind },
      id: `旧人-${s.month}-${++serial}-${kind}`,
    });
    expect(next, kind).not.toBe(s);
    expect(validState(next), kind).toBe(true);
    s = migrateSave(next);
  }
  return s;
}
describe("旧图、两宗、历年故人及青嶂木剑", () => {
  it("药梁已空时只能换引或循根，原取药动作不能双领", () => {
    const base = walk(
      migrateSave(valley),
      "divideSpring",
      "lureRidge",
      "seekMedicineSteps",
    );
    expect(nascentJourneyQuote(base, "pickRipe").error).toBeTruthy();
    const exchanged = walk(base, "offerTrailMedicine"),
      root = walk(base, "readEmptyCalyx");
    expect(queRemaining(exchanged) - queRemaining(root)).toBe(720);
    expect(exchanged.nascentJourney.growth).toEqual(root.nascentJourney.growth);
    expect(nascentJourneyQuote(exchanged, "readEmptyCalyx").error).toBeTruthy();
    expect(() => migrateSave({ ...root, version: 82 })).toThrow();
  });
  it("存药使门前能并肩、也可强拦；迟到只接遗案，寿限边界用月", () => {
    const live = migrateSave(ready),
      dead = migrateSave(later);
    expect(peoplePoints(live).find(p => p.id === "que-gate")).toMatchObject({ kind: "person", speaker: "阙行舟" });
    const bequest = peoplePoints(dead).find(p => p.id === "que-gate");
    expect(bequest?.actions).toContain("openQueBequest");
    expect(bequest?.actor).toBeUndefined();
    expect(bequest?.speech).toBeUndefined();
    expect(bequest?.labelOnly).toBe(true);
    expect(walk(live, "joinQueOnGate").nascentJourney.people?.que?.result).toBe(
      "together",
    );
    expect(
      walk(live, "blockQueOnGate").nascentJourney.people?.que?.result,
    ).toBe("opposed");
    expect(nascentJourneyQuote(dead, "joinQueOnGate").error).toBeTruthy();
    expect(
      walk(dead, "openQueBequest").nascentJourney.people?.que?.result,
    ).toBe("bequest");
    live.month = 5280;
    expect(queRemaining(live)).toBe(0);
    expect(nascentJourneyQuote(live, "joinQueOnGate").error).toBeTruthy();
  });
  it("衡璇全尺和澄渊副舟各自归还；一份补证仅能用一次，普通取证仍可进行", () => {
    const start = walk(
      migrateSave(late),
      "visitFerry",
      "borrowRawPlate",
      "reserveEbb",
    );
    const a = walk(
      start,
      "visitGate",
      "readGateArchive",
      "compareRawPlate",
      "halfOpen",
      "brakeGate",
      "matchPlateCopy",
    );
    expect(a.nascentJourney.gate.backup).toBe(true);
    expect(a.nascentJourney.people?.receipt).toBe("plate");
    expect(nascentJourneyQuote(a, "matchPlateCopy").error).toBeTruthy();
    const b = walk(
      start,
      "followBoat",
      "receiveEbbBoat",
      "returnFerry",
      "visitGate",
      "halfOpen",
      "shieldGateBank",
      "returnFerry",
      "followBoat",
      "matchEbbSlip",
    );
    expect(b.nascentJourney.people?.receipt).toBe("skiff");
    const c = walk(
      start,
      "visitGate",
      "joinQueOnGate",
      "halfOpen",
      "haulGateBoat",
      "readQueWitness",
    );
    expect(c.nascentJourney.people?.receipt).toBe("que");
    const opposed = walk(
      start,
      "visitGate",
      "blockQueOnGate",
      "halfOpen",
      "haulGateBoat",
    );
    expect(nascentJourneyQuote(opposed, "readQueWitness").error).toBeTruthy();
  });
  it("只辨过残刃的来客照实记炉声，闸房和接舟岸按眼前缺证说话", () => {
    const base = migrateSave(late);
    base.nascentJourney.boat.inscription = false;
    expect(validState(base)).toBe(true);
    const ferry = walk(base, "visitFerry");
    const person = (s: State, id: string) => peoplePoints(s).find(p => p.id === id);
    expect(person(ferry, "wen-plate")).toMatchObject({ kind: "person", speaker: "衡璇执事", speech: expect.stringContaining("刃上听来的炉声") });
    const visit = walk(ferry, "borrowRawPlate", "reserveEbb", "visitGate", "halfOpen", "brakeGate", "readGateArchive");
    expect(person(visit, "wen-plate")?.speech).toContain("闸叶把末行压住了");
    const boat = walk(ferry, "reserveEbb", "visitGate", "halfOpen", "shieldGateBank", "returnFerry", "followBoat");
    expect(person(boat, "shen-boat")).toMatchObject({ kind: "person", speaker: "澄渊船工", speech: expect.stringContaining("浮标没找着") });
  });
  it("未见的生死不靠猜；前期分丹和寻姐结果分别投映", () => {
    const s = migrateSave(stay);
    expect(oldWitness(s, "post")).toContain("你带丹离府");
    s.journey.maps.sea = 3;
    expect(oldWitness(s, "post")).toContain("雾海");
    s.foundationJourney.sister = "reunited";
    expect(oldWitness(s, "ruler")).toContain("郁晚舟");
    expect(oldWitness(s, "case")).toContain("药队契纸");
    s.month = 719;
    expect(oldWitness(s, "watch")).toContain("季衡把木剑");
    expect(oldWitness(s, "ruler")).toContain("郁青把自己画错");
    s.month = 720;
    expect(oldWitness(s, "watch")).toContain("值夜弟子把灯");
    expect(oldWitness(s, "ruler")).toContain("掌尺人把药队旧图");
  });
  it("元婴当月亲送家书才登记古渡代收；约期过后仍读到确凿的父亲亲笔", () => {
    const base = migrateSave(family);
    const done = dispatch(base, {
      type: "explore",
      place: "sea",
      id: "亲自送回家书",
    });
    expect(validState(done)).toBe(true);
    expect(done.nascentJourney.people?.postDeliveredAt).toBe(done.month);
    expect(oldWitness(done, "post")).toContain("陆迟把驿簿翻平");
    expect(explorationClosure(done, "sea")?.next).toContain(`第 ${done.month + 12} 月`);
    const returned = dispatch(done, { type: "outerSea", action: { kind: "sail" }, id: "循海路找回函" });
    expect(returned.outerSea.location).toBe("ferry");
    const atPost = walk(returned, "visitFerry", "readLuPost");
    expect(atPost.nascentJourney.note).toContain("旧信和转寄单");
    expect(atPost.nascentJourney.note).toContain("从雾海带回的亲笔");
    const firstVisit = structuredClone(returned);
    delete firstVisit.nascentJourney.people!.memories;
    expect(peopleCopy(firstVisit, "readLuPost")[0]).toBe("和陆迟一起拆回函");
    const opened = walk(firstVisit, "visitFerry", "readLuPost");
    expect(opened.nascentJourney.note).toContain("拆开那封回函");
    expect(opened.nascentJourney.note).toContain("从雾海带回的亲笔");
    expect(peopleCopy(opened, "readLuPost")[0]).toBe("和陆迟重看驿簿");
    const reread = walk(opened, "readLuPost");
    expect(reread.month).toBe(opened.month);
    expect(reread.nascentJourney.people).toEqual(opened.nascentJourney.people);
    expect(reread.nascentJourney.note).toContain("旧信和转寄单");
    const answered = walk(atPost, "answerLuPost");
    expect(explorationClosure(migrateSave(answered), "sea")?.next).toContain("已记下你托出去的回话");
    expect(peopleCopy(answered, "readLuPost")[0]).toBe("请陆迟翻到回话的那一页");
    expect(walk(answered, "readLuPost").nascentJourney.note).toContain("你托的那页，记在这儿");
    expect(nascentJourneyQuote(answered, "closeLuPost").error).toBeTruthy();
    const closed = walk(atPost, "closeLuPost");
    expect(explorationClosure(migrateSave(closed), "sea")?.next).toContain("留着你到访的那一笔");
    expect(peopleCopy(closed, "readLuPost")[0]).toBe("和陆迟重看来访那一笔");
    expect(walk(closed, "readLuPost").nascentJourney.note).toContain("上回你只留了来访的一笔");
    expect(nascentJourneyQuote(closed, "answerLuPost").error).toBeTruthy();
    for (const [branch, label, recorded] of [
      [answered, "请掌簿人核对托信记录", "代寄栏"],
      [closed, "请掌簿人翻看来访栏", "来访栏"],
    ] as const) {
      const offDuty = migrateSave({ ...branch, month: branch.month + 13 });
      expect(peopleCopy(offDuty, "readLuPost")[0]).toBe(label);
      const { note } = walk(offDuty, "readLuPost").nascentJourney;
      expect(note).toContain("掌簿人");
      expect(note).toContain(recorded);
      expect(note).toContain("从雾海带回的亲笔");
    }
    done.month += 13;
    expect(oldWitness(done, "post")).toContain("掌簿人拨开匣口");
    expect(oldWitness(done, "post")).toContain("从雾海带回的亲笔");
    expect(explorationClosure(done, "sea")?.next).toContain("掌簿人");
    expect(peopleCopy(done, "readLuPost")[0]).toBe("请掌簿人重翻陆家那一页");
    expect(base.journey.maps.sea).toBe(2);
  });
  it("元婴在无名渡当面认亲后，两年尺班期满才换人，已核过的签信仍在", () => {
    const s = migrateSave(promise);
    const done = dispatch(s, {
      type: "foundationJourney",
      action: { kind: "reuniteSister" },
      id: "侧院亲见",
    });
    expect(validState(done)).toBe(true);
    expect(done.nascentJourney.people?.sisterReunitedAt).toBe(done.month);
    expect(done.foundationJourney.last).toContain("我只等来了这个");
    expect(oldWitness(done, "ruler")).toContain("郁青把自己画错");
    expect(peopleCopy(done, "readYuRuler")[0]).toBe("和郁青核对药队旧签");
    expect(peoplePoints(migrateSave(atRuler)).find(point => point.id === "yu-scale")).toMatchObject({
      kind: "person", speaker: "郁青", speech: expect.stringContaining("我姐真给我来信了"),
    });
    done.month += 25;
    expect(oldWitness(done, "ruler")).toContain("掌尺人把药队旧图");
    expect(oldWitness(done, "ruler")).toContain("郁晚舟");
    expect(peopleCopy(done, "readYuRuler")[0]).toBe("请掌尺人指认郁家旧签");
    const pass = walk(migrateSave(stay), "visitPass");
    expect(peoplePoints(pass).find(point => point.id === "yu-scale")).toMatchObject({
      kind: "person", speaker: "掌尺人", status: "查看药队旧签",
      speech: expect.stringContaining("刚从水里提起来"),
    });
  });
  it("留界后雪关邀战可收剑重约，战中不能离场、结算或伪造血量", () => {
    const base = walk(
      migrateSave(stay),
      "visitPass",
      "inviteYoungSword",
      "answerYoungDiscern",
    );
    expect(nascentJourneyQuote(base, "returnHome").error).toBeTruthy();
    const tamper = structuredClone(base);
    tamper.nascentJourney.people!.duel!.enemy = 999;
    expect(validState(tamper)).toBe(false);
    const won = walk(
      base,
      "endYoungBout",
      "inviteYoungSword",
      "answerYoungDiscern",
      "answerYoungGuard",
      "answerYoungStrike",
    );
    expect(won.nascentJourney.people?.challenge).toBe("won");
    expect(nascentJourneyQuote(won, "inviteYoungSword").error).toBeTruthy();
    expect(won.status).toBe("alive");
  });
});
