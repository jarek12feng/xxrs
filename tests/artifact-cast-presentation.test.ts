// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef, type Component } from "vue";
import { expect, it } from "vitest";
import ArtifactCast from "../src/scene2d/combat/ArtifactCast.vue";
import EquipmentCast from "../src/scene2d/combat/EquipmentCast.vue";
import RealmCastField from "../src/scene2d/combat/RealmCastField.vue";
import { artifactEffects } from "../src/scene2d/combat/artifact-effects";
import type { CombatPhase } from "../src/scene2d/combat/sequence";

function mountCast(component: Component, initial: Record<string, unknown>) {
  const props = shallowRef(initial);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(component, props.value) });
  app.mount(host);

  return {
    query: (selector: string) => host.querySelector(selector),
    update: async (changes: { phase?: CombatPhase; reflected?: boolean; sheltered?: boolean; recovered?: boolean; ordinary?: boolean }) => {
      props.value = { ...props.value, ...changes };
      await nextTick();
    },
    unmount: () => app.unmount(),
  };
}

it.each([
  { target: "an opponent", arrayTarget: false, targetPoint: "100 54" },
  { target: "the array core", arrayTarget: true, targetPoint: "94 51" },
])("shows a feint from $target and sends the reflection to that same point on impact", async ({ arrayTarget, targetPoint }) => {
  const cast = mountCast(ArtifactCast, { effect: artifactEffects.pearlReflect!, phase: "approach", reflected: true, arrayTarget });
  try {
    expect(cast.query(".incoming, .reflection")).toBeNull();
    await cast.update({ phase: "strike" });
    const threat = cast.query(".incoming")?.getAttribute("d");
    expect(threat).toMatch(new RegExp(`^M${targetPoint}.+12 47$`));
    expect(cast.query(".reflection")).toBeNull();
    await cast.update({ phase: "impact" });
    expect(cast.query(".incoming")).toBeNull();
    expect(cast.query(".reflected")?.getAttribute("d")).toMatch(new RegExp(`^M12 47.+${targetPoint}$`));
    expect(cast.query(".reflection-tip")).not.toBeNull();
    await cast.update({ phase: "return" });
    expect(cast.query(".reflection")).toBeNull();
  } finally {
    cast.unmount();
  }
});

it("keeps pearl protection close to the caster on physical attacks", async () => {
  const cast = mountCast(ArtifactCast, { effect: artifactEffects.pearlReflect!, phase: "strike", reflected: false });
  const realm = mountCast(RealmCastField, { art: "pearlReflect", realm: 2, phase: "impact", reflected: false });
  try {
    expect(cast.query(".incoming")).toBeNull();
    await cast.update({ phase: "impact" });
    expect(cast.query(".pearl-ward")).not.toBeNull();
    expect(cast.query(".reflection")).toBeNull();
    expect(realm.query(".far-halo")).toBeNull();
    await realm.update({ reflected: true });
    expect(realm.query(".far-halo")).not.toBeNull();
  } finally {
    cast.unmount();
    realm.unmount();
  }
});

it("makes a guarded tide sword curl back into a water curtain and a released sword cut forward", async () => {
  const cast = mountCast(ArtifactCast, { effect: artifactEffects.tideCut!, phase: "impact", sheltered: true });
  const realm = mountCast(RealmCastField, { art: "tideCut", realm: 2, phase: "impact", reflected: false, sheltered: true });
  try {
    expect(cast.query(".released-shear")).toBeNull();
    expect(cast.query(".blade-wake")?.hasAttribute("pathLength")).toBe(false);
    expect(realm.query('[data-tide="sheltered"]')).not.toBeNull();
    await cast.update({ phase: "return" });
    expect(cast.query(".tide-ward")).not.toBeNull();
    expect(cast.query(".ward-curtain")).not.toBeNull();
    await cast.update({ phase: "impact", sheltered: false });
    expect(cast.query(".released-shear")).not.toBeNull();
    await realm.update({ sheltered: false });
    expect(realm.query('[data-tide="released"]')).not.toBeNull();
    await cast.update({ phase: "return" });
    expect(cast.query(".tide-ward")).toBeNull();
  } finally {
    cast.unmount();
    realm.unmount();
  }
});

it("distinguishes active bottle flow from ordinary guard and shows recovery only when it happened", async () => {
  const cast = mountCast(EquipmentCast, { tool: "vial", phase: "approach" });
  try {
    expect(cast.query(".vial-spill-core")).toBeNull();
    await cast.update({ phase: "strike" });
    expect(cast.query(".vial-spill-core")).not.toBeNull();
    expect(cast.query(".vial-recovery")).toBeNull();
    await cast.update({ phase: "impact" });
    expect(cast.query(".vial-recovery")).toBeNull();
    await cast.update({ recovered: true });
    expect(cast.query(".vial-recovery")).not.toBeNull();
    await cast.update({ phase: "return" });
    expect(cast.query(".vial-recovery")).toBeNull();
    await cast.update({ phase: "impact", ordinary: true });
    expect(cast.query(".vial-spill-core, .vial-recovery")).toBeNull();
  } finally {
    cast.unmount();
  }
});
