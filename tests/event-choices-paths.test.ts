// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it, vi } from "vitest";
import { eventView } from "../src/core";
import { presentedEventChoices } from "../src/scene2d/event-options";
import EventChoices from "../src/scene2d/EventChoices.vue";
import EventScene from "../src/scene2d/EventScene.vue";
import { createCultivator } from "../tools/cultivator-fixture";

function gate(aptitude: "sturdy" | "insightful" | "perceptive" = "insightful") {
  const s = createCultivator("青石", "wood", 42, aptitude, "male");
  Object.assign(s, { qi: 230, sense: 8, study: 2, herbs: 4 });
  s.pending = { id: "1:120:crossing", kind: "crossing" };
  s.story.stage = "crossing";
  s.story.luchi = "companion";
  s.story.choice = "none";
  s.memories.visit = true;
  return s;
}

it.each([
  ["sturdy", "heal", "endure"],
  ["insightful", "lesson", "decipher"],
  ["perceptive", "herbs", "medicine"],
] as const)("石阵优先展示当年与陆迟约好的解法 · %s", (aptitude, support, first) => {
  const s = gate(aptitude);
  s.memories.support = support;
  const source = eventView(s)!.options;
  const ids = source.map(o => o.id);
  const {options,exit} = presentedEventChoices(s, source);
  expect(options[0].id).toBe(first);
  expect(options.filter(o => o.disabled)).toEqual(options.slice(options.filter(o => !o.disabled).length));
  expect(exit[0].confirm).toContain("让陆迟先行");
  expect(source.map(o => o.id)).toEqual(ids);
  expect(source.every(o => !o.confirm)).toBe(true);
  s.story.choice = "missed";
  s.story.luchi = "distant";
  const alone = presentedEventChoices(s, eventView(s)!.options);
  expect(alone.exit[0].confirm).toBeUndefined();
  expect(alone.options[0].id).toBe(aptitude === "perceptive" ? "sense" : first);
});

it("冬夜所学若不够开门，仍先看能走的路", () => {
  const s = gate();
  s.memories.support = "lesson";
  s.study = 0;
  const shown = presentedEventChoices(s, eventView(s)!.options);
  expect(shown.options[0].id).toBe("sense");
  expect(shown.options.find(o => o.id === "decipher")?.disabled).toContain("心得 0/1");
});

it("陆迟邀约保留能兑现的顺序和退约代价", () => {
  const s = gate();
  s.pending = { kind:"letter", id:"1:12:letter" };
  expect(presentedEventChoices(s, eventView(s)!.options).options[0].id).toBe("read");
  s.pending = { kind:"visit", id:"1:24:visit" };
  expect(presentedEventChoices(s, eventView(s)!.options).options[0].id).toBe("lesson");
  s.pending = { kind:"departure", id:"1:120:departure" };
  const {options,exit} = presentedEventChoices(s, eventView(s)!.options);
  expect(options.map(o => o.id)).toEqual(["go"]);
  expect(exit[0]).toMatchObject({id:"stay", confirm:"让陆迟独自赴约"});
  expect(exit[0].hint).toContain("失约");
});

it("石阵的退出在最后。键盘翻页和退回确认都不失约，再确认才发出原操作", async () => {
  const s = gate();
  s.memories.support = "lesson";
  const event = eventView(s)!;
  const choices = presentedEventChoices(s, event.options);
  const onChoose = vi.fn();
  const render = (options: typeof choices.options) => h(EventChoices, {options,busy:false,onChoose});
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(() => h(EventScene, {image:"",title:event.title,body:event.body}, {
    default: () => render(choices.options),
    exit: () => render(choices.exit),
  }));
  try {
    app.mount(host);
    await nextTick();
    const list = host.querySelector<HTMLElement>(".event-actions")!;
    const last = () => list.querySelectorAll<HTMLButtonElement>("button");
    const exit = () => last()[last().length - 1];
    expect(last()[0].textContent).toContain("与陆迟合读");
    expect(exit().textContent).toContain("退出石阵");
    Object.defineProperties(list,{clientHeight:{value:120},scrollHeight:{value:280}});
    list.dispatchEvent(new Event("scroll"));
    await nextTick();
    host.querySelector<HTMLButtonElement>(".event-page")!.click();
    expect(list.scrollTop).toBeGreaterThan(0);
    exit().click();
    await nextTick();
    expect(document.activeElement?.textContent).toContain("回去再想想");
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", {key:"Escape", bubbles:true}));
    await nextTick();
    expect(document.activeElement).toBe(exit());
    exit().click();
    await nextTick();
    expect(onChoose).not.toHaveBeenCalled();
    expect(exit().textContent).toContain("失去护法");
    exit().dispatchEvent(new MouseEvent("click", {detail:2, bubbles:true}));
    expect(onChoose).not.toHaveBeenCalled();
    exit().click();
    expect(onChoose).toHaveBeenCalledExactlyOnceWith("withdraw");
  } finally {
    app.unmount();
    host.remove();
  }
});
