// @vitest-environment happy-dom
import { createApp, h, nextTick, ref } from "vue";
import { expect, it } from "vitest";
import CombatBar from "../src/scene2d/combat/CombatBar.vue";
it("omits the reference area when the fight has no notes or forecast", () => {
  const host = document.createElement("div");
  const app = createApp(CombatBar, {
    turn: 0, player: 50, playerMax: 50, enemy: 50, enemyMax: 50,
    enemyName: "守关者", tell: "准备出招", options: [{ id: "guard", label: "守势" }],
  });
  app.mount(host);
  try {
    expect(host.querySelector(".combat-reference")).toBeNull();
    expect(host.querySelector(".combat-retreat")).not.toBeNull();
  } finally { app.unmount(); }
});
it("shows exact previews and emits only requested commands, busy disables both move and retreat", () => {
  for (const busy of [false, true]) {
    const moves: string[] = [];
    let retreat = 0;
    const host = document.createElement("div");
    const app = createApp(CombatBar, {
      turn: 2,
      player: 73,
      playerMax: 100,
      enemy: 40,
      enemyMax: 76,
      enemyName: "赤背岩獾",
      tell: "背甲绷紧",
      options: [
        { id: "guard", label: "守势", detail: "伤敌 12 · 承伤 4 · 耗草 1" },
      ],
      busy,
      onMove: (id: string) => moves.push(id),
      onRetreat: () => retreat++,
    });
    app.mount(host);
    try {
      expect(host.textContent).toContain("伤敌 12 · 承伤 4 · 耗草 1");
      expect(host.textContent).toContain("第 3 合");
      expect([...host.querySelectorAll(".combat-vitals meter")].map(meter =>
        [meter.getAttribute("value"), meter.getAttribute("max")],
      )).toEqual([["73", "100"], ["40", "76"]]);
      const buttons = host.querySelectorAll("button");
      buttons[0]!.click();
      buttons[1]!.click();
      expect(moves).toEqual(busy ? [] : ["guard"]);
      expect(retreat).toBe(busy ? 0 : 1);
    } finally {
      app.unmount();
    }
  }
});
it("retreat rule lock and disabled options cannot emit commands, and held Enter is suppressed", () => {
  const commands: string[] = [];
  const host = document.createElement("div");
  const app = createApp(CombatBar, {
    turn: 0,
    player: 50,
    playerMax: 50,
    enemy: 50,
    enemyMax: 50,
    enemyName: "守关者",
    tell: "准备出招",
    retreatDisabled: true,
    options: [{ id: "guard", label: "守势", disabled: true }],
    onMove: (id: string) => commands.push(id),
    onRetreat: () => commands.push("withdraw"),
  });
  app.mount(host);
  try {
    const buttons = host.querySelectorAll("button");
    expect(buttons[1]!.disabled).toBe(true);
    // Guard handlers too, not just the DOM disabled attribute.
    buttons[0]!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    buttons[1]!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(commands).toEqual([]);
    // Disabled controls cannot receive keyboard focus. Dispatch from the command group.
    const group = host.querySelector(".combat-commands")!;
    const held = new KeyboardEvent("keydown", {
      key: "Enter",
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    group.dispatchEvent(held);
    expect(held.defaultPrevented).toBe(true);
    const single = new KeyboardEvent("keydown", {
      key: "Enter",
      repeat: false,
      bubbles: true,
      cancelable: true,
    });
    group.dispatchEvent(single);
    expect(single.defaultPrevented).toBe(false);
    const tab = new KeyboardEvent("keydown", {
      key: "Tab",
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    group.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(false);
  } finally {
    app.unmount();
  }
});

it.each([
  { disabled: false, exit: "skip" }, { disabled: true, exit: "skip" },
  { disabled: false, exit: "other action" }, { disabled: false, exit: "pointer" },
])("restores the appropriate combat focus (disabled: $disabled, ends via $exit)", async ({ disabled, exit }) => {
  const host = document.body.appendChild(document.createElement("div"));
  const phase = ref("ready"), turn = ref(0);
  const app = createApp({ render: () => h("div", [
    h("div", { class: "combat-field", "data-phase": phase.value }, phase.value === "ready" ? [] : [
      h("button", { "data-combat-skip": "", onClick: () => { phase.value = "ready"; } }, "跳过"),
    ]),
    h(CombatBar, {
      turn: turn.value, player: 10, playerMax: 10, enemy: 10, enemyMax: 10,
      enemyName: "守关者", tell: "准备出招",
      options: [{ id: "guard", label: "守势", disabled: disabled && turn.value > 0 }, { id: "strike", label: "反击" }],
      onMove: () => { turn.value++; phase.value = "impact"; },
    }),
    h("button", { id: "other-action" }, "查看菜单"),
  ]) });
  const render = async () => { await nextTick(); await new Promise(resolve => setTimeout(resolve, 0)); };
  app.mount(host);
  try {
    const [guard, strike] = host.querySelectorAll(".combat-commands button") as NodeListOf<HTMLButtonElement>;
    guard!.focus();
    guard!.click();
    await render();
    const skip = host.querySelector<HTMLButtonElement>("[data-combat-skip]");
    expect(document.activeElement).toBe(skip);
    if (exit === "other action") {
      host.querySelector<HTMLButtonElement>("#other-action")!.focus();
      phase.value = "ready";
    } else if (exit === "pointer") {
      host.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
      skip!.blur();
      phase.value = "ready";
    } else skip!.click();
    await render();
    const expected = exit === "other action" ? host.querySelector("#other-action") :
      exit === "pointer" ? document.body : disabled ? strike : guard;
    expect(document.activeElement).toBe(expected);
  } finally { app.unmount(); host.remove(); }
});

it("战报、提示和推演共享一个互斥展开组", () => {
  const host = document.createElement("div");
  const app = createApp(CombatBar, {
    turn: 3, player: 51, playerMax: 70, enemy: 25, enemyMax: 80,
    enemyName: "守珠傀儡", tell: "浅槽里起了白沫", lastExchange: "贺崇抛缆",
    help: "潮将至", options: [{id:"guard",label:"守势",preview:"承伤 2"}]
  });
  app.mount(host);
  try {
    const groups = [...host.querySelectorAll(".combat-reference details")].map(d => d.getAttribute("name"));
    expect(groups).toHaveLength(3);
    expect(groups[0]).toBeTruthy();
    expect(new Set(groups).size).toBe(1);
  } finally {
    app.unmount();
  }
});
