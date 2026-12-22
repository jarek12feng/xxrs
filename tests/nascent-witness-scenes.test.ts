// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import post from "../docs/nascent-people-20261120/father-at-post.json";
import ruler from "../docs/nascent-people-20261120/yu-at-ruler.json";
import stay from "../docs/nascent-endings-20261120/lamp-stay.json";
import { peoplePoints } from "../src/nascent-journey/people-points";
import { oldWitness, postPhase, rulerPhase } from "../src/nascent-journey/people-history";
import { endingReview } from "../src/nascent-journey/ending-legacy";
import NascentJourneyPanel from "../src/nascent-journey/NascentJourneyPanel.vue";

it("古渡当月仍能见陆迟，交班二十年后初访才读到当年等船的小字", () => {
  const s = migrateSave(post);
  const p = s.nascentJourney.people!;
  delete p.memories;
  const clerk = () => peoplePoints(s).find(a => a.witness === "post");
  p.postDeliveredAt=800;
  const last = p.postDeliveredAt! + 12;
  s.month = last;
  expect(clerk()).toMatchObject({ speaker: "陆迟", speech: expect.stringContaining("月底") });
  s.month++;
  expect(clerk()).toMatchObject({ speaker: "掌簿人", speech: expect.stringContaining("交过班") });
  s.month = last + 239;
  expect(postPhase(s)).toBe("handedOver");
  expect(oldWitness(s, "post")).not.toContain("等下一班船");
  expect(oldWitness(s, "post")).not.toContain("交班已有");
  s.month++;
  expect(oldWitness(s, "post")).toContain("等下一班船");
  expect(oldWitness(s, "post")).toContain("交班已有20年");
  p.memories = ["post"];
  expect(clerk()?.speech).toContain("衬纸");
  p.luReply = "answered";
  expect(clerk()?.speech).toContain("代寄栏");
  expect(oldWitness(s, "post")).toContain("陆迟交班已有20年");
  p.luReply = "closed";
  expect(clerk()?.speech).toContain("空着");
  delete p.postDeliveredAt;
  expect(postPhase(s)).toBe("undated");
  expect(oldWitness(s, "post")).not.toContain("交班已有");
  expect(clerk()?.speech).not.toContain("装订");
});

it("郁青交班前后与歪药篓传到后辈，缺日期不推算换尺", () => {
  const s = migrateSave(ruler);
  const p = s.nascentJourney.people!;
  const atPass = () => peoplePoints(s).find(a => a.witness === "ruler");
  p.sisterReunitedAt=800;
  s.month = p.sisterReunitedAt! + 24;
  expect(atPass()?.speaker).toBe("郁青");
  expect(oldWitness(s, "ruler")).toContain("留给接班的");
  s.month++;
  expect(atPass()).toMatchObject({ speaker: "掌尺人", speech: expect.stringContaining("捎往侧院") });
  s.month += 239;
  expect(rulerPhase(s)).toBe("decades");
  expect(atPass()?.speech).toContain("描正");
  expect(oldWitness(s, "ruler")).toContain("郁晚舟");
  expect(oldWitness(s, "ruler")).toContain("20年前");
  s.month += 80 * 12;
  expect(oldWitness(s, "ruler")).toContain("100年前");
  delete p.sisterReunitedAt;
  s.foundationJourney.sister = "promised";
  expect(atPass()?.speech).toContain("没找着");
  expect(oldWitness(s, "ruler")).not.toContain("姐弟重逢");
});

it("行卷只收亲眼翻阅的旧事，托信、留名与尚未落笔分开", () => {
  const s = migrateSave(stay);
  const lines = () => endingReview(s).records.join("");
  expect(lines()).not.toContain("古渡驿簿");
  s.nascentJourney.people = { memories: ["post", "watch", "case"] };
  expect(lines()).toContain("笔尖");
  expect(lines()).toContain("季衡");
  expect(lines()).toContain("温蘅");
  expect(lines()).not.toContain("郁晚舟");
  s.nascentJourney.people.luReply = "closed";
  expect(lines()).toContain("代寄栏还是空的");
  s.nascentJourney.people.luReply = "answered";
  expect(lines()).toContain("一行你的字");
  expect(endingReview(migrateSave(ruler)).records.join("")).toContain("郁晚舟");
});

it.each(["answerLuPost", "closeLuPost"] as const)("驿簿 %s 保存后换页，重载与交班后不退回初访", async kind => {
  const state = shallowRef(migrateSave(post));
  delete state.value.nascentJourney.people!.memories;
  const month = state.value.month;
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(NascentJourneyPanel, {
    game: state.value,
    onAct: (intent: Intent) => {
      state.value = dispatch(state.value, { ...intent, id: "驿簿" + state.value.nascentJourney.people?.memories?.length });
    },
  }) });
  const page = () => host.querySelector("[data-page]")?.getAttribute("data-page");
  async function click(selector: string) {
    host.querySelector<HTMLButtonElement>(selector)!.click();
    await nextTick();
  }
  app.mount(host);
  try {
    const before = state.value;
    await click('[data-hotspot="lu-post"]');
    expect(state.value).toBe(before);
    expect(page()).toBe("first");
    await click('[data-journey-action="readLuPost"]');
    expect(page()).toBe("read");
    await click(`[data-journey-action="${kind}"]`);
    const expected = kind === "answerLuPost" ? "answered" : "closed";
    expect(page()).toBe(expected);
    expect(validState(state.value)).toBe(true);
    expect(state.value.month).toBe(month);
    state.value = migrateSave({ ...state.value, month: month + 260 });
    await nextTick();
    expect(page()).toBe(expected);
    expect(host.querySelector('[data-phase="undated"]')).toBeTruthy();
    expect(host.querySelector('[data-hotspot="lu-post"]')?.textContent).toContain("掌簿人");
  } finally { app.unmount(); host.remove(); }
});

it.each([
  ["pass", "ruler", "snow", "yu-scale"],
  ["swordyard", "watch", "pine", "ji-watch"],
  ["orchard", "case", "petal", "wen-case"],
  ["estate", "case", "pollen", "wen-case"],
] as const)("%s 只在对应人物可见时显示器物，翻过再见有回应", async (place, kind, air, id) => {
  const s = migrateSave(ruler);
  s.nascentJourney.location = place;
  delete s.nascentJourney.people!.memories;
  const game = shallowRef(s);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(NascentJourneyPanel, { game: game.value }) });
  app.mount(host);
  try {
    const field = () => host.querySelector(`[data-witness="${kind}"]`);
    expect(field()?.querySelector("." + air)).toBeTruthy();
    expect(field()?.classList.contains("seen")).toBe(false);
    host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!.click();
    await nextTick();
    const first = host.querySelector(".npc-speech")?.textContent;
    expect(first).toBeTruthy();
    const updated = structuredClone(s);
    updated.nascentJourney.people!.memories = [kind];
    game.value = updated;
    await nextTick();
    expect(field()?.classList.contains("seen")).toBe(true);
    expect(host.querySelector(".npc-speech")?.textContent).not.toBe(first);
    game.value = { ...s, outerSea: { ...s.outerSea, location: "home" } };
    await nextTick();
    expect(field()).toBeNull();
  } finally { app.unmount(); host.remove(); }
});

it("旧尺刻痕随护车经历留下，亲眼看过后由郁青和接班人分别回应", () => {
  const s = migrateSave(ruler);
  const p = s.nascentJourney.people!;
  const atPass = () => peoplePoints(s).find(a => a.witness === "ruler");
  p.sisterReunitedAt=800;
  s.month = p.sisterReunitedAt! + 12;
  p.memories = [];
  s.shortLoops.completed.cart = 1;
  expect(oldWitness(s, "ruler")).toContain("三道短线");
  expect(atPass()?.speech).not.toContain("凳子");
  p.memories = ["ruler"];
  expect(atPass()?.speech).toContain("凳子");
  s.month += 264;
  expect(atPass()).toMatchObject({ speaker: "掌尺人", speech: expect.stringContaining("那一趟车") });
});
