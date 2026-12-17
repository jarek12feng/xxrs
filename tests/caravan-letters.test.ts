// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { commissionCheckpoint } from "../docs/feedback-commission-review-20261118/checkpoint";
import { openingRun } from "../tools/opening-pace";
import { dispatch, migrateSave, validState } from "../src/core";
import { yuCartMemory } from "../src/expedition/cart-history";
import { ferryKin } from "../src/foundation-journey/ferry-inquiry";
import { caravanVisit } from "../src/qi-journey/caravan";
import { caravanLetter } from "../src/qi-journey/caravan-letters";
import CaravanOrders from "../src/qi-journey/CaravanOrders.vue";

it("郁青只记已交到药童手上的那一篓，交战中、撤回和旧档不推断成败", () => {
  const { escort, finish } = openingRun("spring",false);
  expect(yuCartMemory(finish)?.home).toContain("车把式解下");
  const yu = ferryKin(finish, true);
  expect(yu.speechTurns).toEqual([expect.stringContaining("按住篓绳"), yu.speech]);
  expect(caravanLetter(finish,"survey","loading")).toContain("保下的那一篓");
  let s = dispatch(escort, {type:"expedition",action:"discern",id:"first"});
  expect(s.expedition.cargo).toBe("scattered");
  expect(caravanLetter(s,"survey","home")).not.toContain("半篓");
  const withdrawn = dispatch(s,{type:"expedition",action:"withdraw",id:"withdraw"});
  expect(yuCartMemory(withdrawn)).toBeUndefined();
  expect(caravanLetter(withdrawn,"survey","home")).not.toContain("半篓");
  for (const action of ["guard","discern","guard","strike","discern"] as const) {
    if (!s.expedition.duel) break;
    s = dispatch(s,{type:"expedition",action,id:"next-"+s.expedition.duel.turn});
  }
  expect(caravanLetter(s,"survey","home")).toContain("隔着泉");
  expect(yuCartMemory(s)?.home).toContain("拆成两包");
  expect(ferryKin(s, true).speechTurns?.[0]).toContain("半篓药");
  s.foundationJourney.sister = "reunited";
  expect(ferryKin(s, true).speechTurns).toBeUndefined();
  delete s.expedition.cargo;
  expect(yuCartMemory(s)).toBeUndefined();
  expect(caravanLetter(s,"survey","home")).not.toMatch(/半篓|保下的那一篓/);
});

it.each([["supplies","船娘"],["roots","细根"],["legacy","背篓"]] as const)("温蘅的药签记得山祠的 %s 取舍", (rescueChoice, mark) => {
  const s = openingRun("spring",false).practice;
  s.adventure.rescueChoice = rescueChoice;
  expect(caravanLetter(s,"herbs","loading")).toContain(mark);
  if (rescueChoice !== "roots") expect(caravanLetter(s,"herbs","loading")).not.toContain("山祠学的");
});

it("点药签不结算，交清后可当场翻簿、进谷、回坊，重读不重复交药或领奖", async () => {
  const before = commissionCheckpoint("qi");
  const game = shallowRef(before);
  const host = document.createElement("div");
  const app = createApp({render:()=>h(CaravanOrders,{
    game: game.value, visit:caravanVisit(game.value), busy:false,
    onDeliver: action => { game.value=dispatch(game.value,{type:"qiJourney",action,id:action}); },
  })});
  app.mount(host);
  async function click(name:string) {
    const btn = [...host.querySelectorAll("button")].find(b=>b.textContent?.includes(name));
    expect(btn?.disabled,name).toBe(false);
    btn!.click();
    await nextTick();
  }
  try {
    await click("温蘅的药签");
    expect(host.querySelector("blockquote")?.textContent).toContain("细根");
    expect(game.value).toBe(before);
    await click("药庐补货");
    expect(host.textContent).toContain("各得两株");
    expect(host.querySelector("[data-commission=herbs]")).toBeNull();
    await click("郁青的归程簿");
    expect(host.textContent).toContain("浅滩");
    await click("内府行路图");
    expect(host.textContent).toContain("拓本");
    expect(game.value.month).toBe(before.month+2);
    expect(game.value.herbs).toBe(before.herbs-4);
    expect(game.value.stones).toBe(before.stones+36);
    await click("郁青的归程簿");
    expect(host.textContent).toContain("等对岸应一声");
    const later = dispatch(game.value,{type:"advance",activity:"work",months:3,id:"away"});
    expect(validState(later)).toBe(true);
    game.value=migrateSave(structuredClone(later));
    await nextTick();
    expect(caravanVisit(game.value)?.phase).toBe("home");
    await click("郁青的归程簿");
    expect(host.textContent).toContain("她数药囊，我数人");
    await click("温蘅的药签");
    expect(host.textContent).toContain("下回换我教人打结");
    expect(game.value).toEqual(later);
    for (const action of ["commission:survey","commission:herbs"] as const)
      expect(dispatch(game.value,{type:"qiJourney",action,id:"repeat-"+action})).toBe(game.value);
  } finally {app.unmount();}
});
