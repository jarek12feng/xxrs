// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import CombatBar from "../src/scene2d/combat/CombatBar.vue";
it("keeps arts separate, reports locked setup and emits only the selected intent", async () => {
  const picked: string[] = [];
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({
    render: () =>
      h(CombatBar, {
        turn: 0,
        player: 40,
        playerMax: 40,
        enemy: 100,
        enemyMax: 100,
        enemyName: "试阵",
        tell: "阵路合拢",
        options: [
          { id: "guard", label: "守势化劲" },
          {
            id: "qiWave",
            label: "归元气刃",
            category: "art",
            disabled: true,
            detail: "先守势蓄息",
          },
          { id: "mirrorRay", label: "引光照隙", category: "art" },
        ],
        onMove: (id: string) => picked.push(id),
      }),
  });
  app.mount(host);
  const button = (name: string) =>
    [...host.querySelectorAll("button")].find((b) =>
      b.textContent?.includes(name),
    )!;
  expect(button("守势化劲")).toBeDefined();
  expect(button("归元气刃")).toBeUndefined();
  button("功法与御器").click();
  await nextTick();
  expect(button("守势化劲")).toBeUndefined();
  expect(button("归元气刃").disabled).toBe(true);
  button("归元气刃").click();
  expect(picked).toEqual([]);
  button("引光照隙").click();
  expect(picked).toEqual(["mirrorRay"]);
  button("基础攻守").click();
  await nextTick();
  button("守势化劲").click();
  expect(picked).toEqual(["mirrorRay", "guard"]);
  app.unmount();
  host.remove();
});
