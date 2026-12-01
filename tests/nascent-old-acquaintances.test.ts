import promise from "../docs/nascent-people-20261120/promised-sister.json";
import family from "../docs/nascent-people-20261120/holding-father-letter.json";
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
    expect(oldWitness(done, "post")).toContain("陆迟坐在代收席");
    expect(explorationClosure(done, "sea")?.next).toContain(`第 ${done.month + 12} 月`);
    expect(peopleCopy(done, "readLuPost")[0]).toBe("和陆迟一起拆回函");
    done.month += 13;
    expect(oldWitness(done, "post")).toContain("掌簿人从陆家");
    expect(oldWitness(done, "post")).toContain("从雾海带回的亲笔");
    expect(explorationClosure(done, "sea")?.next).toContain("掌簿人");
    expect(peopleCopy(done, "readLuPost")[0]).toBe("请掌簿人翻找陆家回函");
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
    expect(oldWitness(done, "ruler")).toContain("郁青把自己画错");
    expect(peopleCopy(done, "readYuRuler")[0]).toBe("和郁青核对药队旧签");
    done.month += 25;
    expect(oldWitness(done, "ruler")).toContain("掌尺人把药队旧图");
    expect(oldWitness(done, "ruler")).toContain("郁晚舟");
    expect(peopleCopy(done, "readYuRuler")[0]).toBe("请掌尺人指认郁家旧签");
    const pass = walk(migrateSave(stay), "visitPass");
    expect(peoplePoints(pass).find(point => point.id === "yu-scale")?.status).toBe("查看药队旧签");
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
