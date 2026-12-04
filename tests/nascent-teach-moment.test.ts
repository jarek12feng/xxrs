// @vitest-environment happy-dom
import { createApp, h, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { migrateSave } from "../src/core";
import { provideEndingAudio } from "../src/nascent-journey/ending-audio";
import TeachEndingMoment from "../src/nascent-journey/TeachEndingMoment.vue";
import { teachEndingMoment } from "../src/nascent-journey/teach-ending-moment";
import teaching from "../docs/nascent-endings-20261120/lamp-teaching.json";

describe("传法批注与后辈镜头", () => {
  it("旧档保留遮灯回岸，重看至人齐才恢复音乐，关闭也能恢复", async () => {
    const journey = migrateSave(teaching).nascentJourney;
    const host = document.createElement("div");
    let audio!: ReturnType<typeof provideEndingAudio>;
    const replay = ref(0);
    const app = createApp({setup() {
      audio = provideEndingAudio(() => {});
      return () => h(TeachEndingMoment, { journey, animate:true, key:replay.value });
    }});
    app.mount(host);
    await nextTick();
    expect(host.querySelector("figure")?.dataset.sign).toBe("star");
    expect(host.textContent).toContain("两只药篓都进了庄门");
    expect(audio.quiet.value).toBe(true);
    host.querySelector(".last")!.dispatchEvent(new Event("animationend"));
    expect(audio.quiet.value).toBe(false);
    replay.value++;
    await nextTick();
    expect(audio.quiet.value).toBe(true);
    app.unmount();
    expect(audio.quiet.value).toBe(false);
  });
  it("按先后分与舍去真岸选择批注，保留裂界、两类护婴和三种工程定标", () => {
    const journey = migrateSave(teaching).nascentJourney;
    const e = journey.ending;
    const snapshot = e.snapshot!;
    e.rounds.forEach((round, index) => round.score = 55 + index);
    expect(teachEndingMoment(journey)?.sign).toBe("seam");
    e.rounds[1]!.score = 45;
    expect(teachEndingMoment(journey)?.sign).toBe("spirit");
    snapshot.guardPulse = true;
    e.rounds[0]!.choice = "splitRush";
    expect(teachEndingMoment(journey)?.sign).toBe("pulse");
    e.rounds[2]!.operation = 0;
    for (const anchor of ["near","far","mirror"] as const) {
      snapshot.projectAnchor = anchor;
      expect(teachEndingMoment(journey)?.sign).toBe(anchor);
    }
  });
  it("三种受卷人的结语各异，未选受卷人时没有后辈镜头", () => {
    const journey = migrateSave(teaching).nascentJourney;
    const legacy = journey.ending.legacy;
    for (const [recipient, phrase] of [
      ["disciple","两个人都过了关"],["estate","药篓"],["archive","又为师弟借了一份"],
    ] as const) {
      legacy.recipient = recipient;
      expect(teachEndingMoment(journey)?.close).toContain(phrase);
    }
    legacy.recipient = "none";
    expect(teachEndingMoment(journey)).toBeNull();
  });
});
