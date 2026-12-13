// @vitest-environment happy-dom
import { createApp, h, nextTick, reactive } from "vue";
import { expect, it } from "vitest";
import StyleOpening from "../src/scene2d/combat/StyleOpening.vue";

function option(id: string, herbs = 0) {
  return { id, label: id, forecast: { herbs, damage: 3, incoming: 5, healing: 0 } };
}

it("随主修时区分临场应变和填入起手，已有招序仍优先", async () => {
  const props = reactive({
    main: "blade", previous: "", following: false, readonly: false, herbs: 1, limit: 0,
    options: [option("discern"), option("swordRush"), option("guard"), option("qiWave")],
  });
  const container = document.createElement("div");
  const app = createApp(() => h(StyleOpening, { ...props }));
  app.mount(container);
  try {
    expect(container.textContent).toContain("乘隙抢攻");
    expect(container.textContent).not.toContain("留空");
    props.following = true;
    await nextTick();
    expect(container.textContent).toContain("起手留空也会随主修应变");
    expect(container.querySelector("button")?.textContent).toBe("填入起手");
    props.main = "breath";
    props.readonly = true;
    await nextTick();
    expect(container.textContent).toContain("守后发气刃");
    expect(container.textContent).toContain("已排招式优先");
    expect(container.textContent).not.toContain("留空");
    expect(container.querySelector("button")).toBeNull();
    props.main = "unknown";
    await nextTick();
    expect(container.textContent).toBe("");
    props.main = "breath";
    props.options = [option("guard")];
    await nextTick();
    expect(container.textContent).toBe("");
  } finally {
    app.unmount();
  }
});

it("长春的应变提示按本场上限区分禁草与限量用草", async () => {
  const props = reactive({
    main: "spring", previous: "", following: true, herbs: 1, limit: 0,
    options: [option("springBind", 1)],
  });
  const container = document.createElement("div");
  const app = createApp(() => h(StyleOpening, { ...props }));
  app.mount(container);
  try {
    expect(container.textContent).toContain("应变不用草");
    expect(container.textContent).toContain("须另设用量");
    props.limit = 1;
    await nextTick();
    expect(container.textContent).toContain("惜草久战");
    expect(container.textContent).not.toContain("不用草");
  } finally {
    app.unmount();
  }
});
