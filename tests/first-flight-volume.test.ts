import { beforeAll, describe, expect, it } from "vitest";
import { play } from "../docs/verification/first-volume-1228/play";
import { setting } from "../src/first-volume/presentation";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { swornVow } from "../src/proof-chronicle/rules";
import { view } from "../src/second-volume/rules";
import { ferryFlight } from "../src/second-volume/first-flight";
import { gameAudioScene } from "../src/audio-scene";
import {
  heroPoseArt,
  heroFlightAppearance,
  heroArt,
} from "../src/presentation/art";

const step = (s: State) => s.qiJourney.volume!.step;
function act(s: State, action: string) {
  return dispatch(s, {
    type: "volume",
    action,
    step: step(s),
    id: "fly-" + step(s),
  });
}
const score = (s: State) => gameAudioScene(s, "", "");
describe("初御剑与无名渡", () => {
  let sky: State, cart: State;
  beforeAll(() => {
    play("blade", 1937, "fair", (s) => {
      if (s.qiJourney.volume!.scene === "cart") cart = s;
      if (s.qiJourney.volume!.scene === "flight") sky = s;
    });
  });
  it("炼气时可与巩砚同过青嶂险弯，也可辞行，筑基御剑仍能望见旧地", () => {
    expect(setting(cart).who).toBe("巩砚");
    expect(setting(cart).speech).toContain("头车");
    const cross = act(cart, "brace");
    expect(cross.qiJourney.volume!.flags.pledge).toBeTruthy();
    expect(setting(cross)).toMatchObject({
      title: expect.stringContaining("青嶂"),
      item: "/art/escort/cart.webp",
    });
    expect(act(cross, "save").qiJourney.volume!.flags.saved).toBeTruthy();
    const away = act(cart, "pass");
    expect(away.qiJourney.volume!.scene).toBe("home");
    expect(away.qiJourney.volume!.flags.left).toBeTruthy();
    expect(migrateSave(away)).toEqual(away);
    expect(setting(sky).speech).not.toMatch(/险弯|药车/);
    expect(setting(sky, "", true).stop?.text).toContain("踏剑出山");
  });
  it("第二卷重读试剑坡后仍可循铃声回青嶂，送头车过弯只结算一次", () => {
    const peak = act(act(sky, "pei"), "next");
    const restored = migrateSave(JSON.parse(JSON.stringify(peak)));
    const bend = act(restored, "wheel");
    expect(bend.second?.scene).toBe("cartRoad");
    expect(view(bend).frame.story).toContain("还认得这道弯");
    const back = act(bend, "lift");
    expect(back.second?.scene).toBe("peak");
    expect(back.second?.flags.cartSeen).toBe(true);
    expect(view(back).frame.story).toContain("无名渡");
    expect(view(back).frame.story).not.toBe(view(peak).frame.story);
    expect(view(migrateSave(back)).frame.story).toBe(view(back).frame.story);
    expect(back.month).toBe(peak.month);
    expect(act(back, "wheel")).toBe(back);
  });
  it("在洞府收功先见器铺来信和青石渡之约，出发后再见来人", () => {
    const stops: string[] = [];
    play("blade", 7553, "fair", undefined, (old, _intent, next) => {
      const scene = next.qiJourney.volume?.scene;
      if (old.qiJourney.volume?.scene !== "home" || (scene !== "forge" && scene !== "appointment")) return;
      const source = setting(next, "", true, "home");
      expect(source.image).toContain("moon-terrace");
      expect(source.actor).toBe("");
      expect(source.stop?.text).toContain(scene === "forge" ? "器铺" : "青石渡");
      expect(setting(next).who).toBe(scene === "forge" ? "裴逐风" : "陆迟");
      stops.push(scene);
    });
    expect(stops).toEqual(["forge", "appointment"]);
  });
  it("首飞还札先见卢雁回，补索不误播托车，旧档仍在归途", () => {
    const meeting = act(sky, "debts");
    expect(meeting.qiJourney.volume!.scene).toBe("reckon");
    const returned = act(meeting, "return");
    expect(returned.qiJourney.volume!.scene).toBe("land");
    expect(setting(returned, "pledge-return").actor).toContain("lu-yanhui");
    expect(setting(returned, "pledge-cart").title).toContain("车行");
    expect(setting(returned).title).toContain("归山");
  });
  it.each([
    ["cart", "homeward-cart"],
    ["home", "herb-lamplight"],
    ["pei", "grand-flight"],
  ])("首站 %s 沿用本地行动，当场学会御剑", (action, music) => {
    const land = act(sky, action);
    expect(land.qiJourney.volume!.feedback).toContain("学会御剑");
    expect(setting(land).speech).toContain("剑鸣");
    expect(setting(land).speech).toContain("试剑坡");
    expect(land.qiJourney.volume!.scene).toBe("land");
    expect(land.wayfaring.swordFlight).toBe("learned");
    expect(score(land).music).toBe(music);
    const peak = act(land, "next");
    expect(peak.second?.scene).toBe("peak");
    expect(peak.month).toBe(sky.month);
    expect(score(peak).music).toBe("grand-realm");
    expect(validState(peak)).toBe(true);
  });
  it.each(["inquiry", "longLife", "devotion", "unbound"])(
    "立愿 %s 只按公共路线结算一次，抵达后再见苏婉宁",
    (wish) => {
      const peak = act(act(sky, "cart"), "next");
      const oath =
        wish === "devotion"
          ? act(act(peak, "home"), "skip")
          : act(peak, "follow");
      const plan = ferryFlight(oath);
      expect(plan).toMatchObject({
        from: "home",
        to: "ferry",
        mode: "flight",
        distance: 2400,
        speed: 3600,
        months: 1,
      });
      const { frame, list } = view(oath);
      expect(frame.story).toContain("如今");
      expect(frame.route).toContain(String(plan.distance));
      expect(list.find((a) => a.id === wish)?.months).toBe(plan.months);
      expect(oath.foundationJourney.location).not.toBe("ferry");
      expect(score(oath)).toEqual(score(peak));
      const arrival = act(oath, wish);
      expect(arrival.month).toBe(oath.month + plan.months);
      expect(arrival.seed).toBe(oath.seed);
      expect(swornVow(arrival)).toBe(wish);
      expect(arrival.social.metMonth).toBe(arrival.month);
      expect(arrival.foundationJourney.location).toBe("ferry");
      expect(arrival.second?.scene).toBe("ferry");
      expect(view(act(arrival, "pair")).frame.story).toContain("我叫贺崇");
      expect(arrival.qiJourney.volume!.last).toContain("倒悬的石门");
      expect(score(arrival)).toEqual({ music: "survey", ambient: "waterside" });
      expect(validState(arrival)).toBe(true);
      const restored = migrateSave(JSON.parse(JSON.stringify(arrival)))!;
      expect(restored.month).toBe(arrival.month);
      expect(
        dispatch(restored, {
          type: "volume",
          id: "late",
          step: step(oath),
          action: wish,
        }),
      ).toBe(restored);
      for (const choice of ["pair", "apart"])
        expect(act(restored, choice).second?.scene).toBe("well");
    },
  );
  it("旧档立愿不重学御剑，报价不改写存档或向炼气开放飞行", () => {
    const oath = act(act(act(sky, "home"), "next"), "follow");
    oath.wayfaring.swordFlight = "none";
    expect(ferryFlight(oath).months).toBe(1);
    expect(oath.wayfaring.swordFlight).toBe("none");
    expect(() => ferryFlight({ ...oath, realm: 0 })).toThrow();
  });
  it("少年和成年炼气的立姿、运功造型均随月龄变化", () => {
    const youth = { ...sky, realm: 0, age: 215 };
    for (const pose of ["idle", "blade"] as const) {
      expect(heroPoseArt(youth, pose)).toContain("youth-" + pose);
      expect(heroPoseArt({ ...youth, age: 216 }, pose)).toContain("qi-" + pose);
    }
  });
  it.each([
    [1, "foundation"],
    [2, "golden"],
    [3, "nascent"],
  ] as const)("境界 %i 的起飞、收势和剧情接续穿同一套衣冠", (realm, outfit) => {
    const state = { ...sky, realm };
    const journey = heroFlightAppearance(heroArt(state), realm);
    expect(journey.kind).toBe(outfit);
    expect(heroPoseArt(state, "flight")).toBe(journey.src);
    for (const pose of [
      "idle",
      "flight",
      "blade",
      "spring",
      "breath",
      "guard",
      "meditate",
    ] as const)
      expect(heroPoseArt(state, pose)).toBe(
        `/art/hero-life/${outfit}-${pose}.webp`,
      );
  });
});
