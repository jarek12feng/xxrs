import { vi } from "vitest";
// Change just the policy at division. All state transitions still go through dispatch.
vi.mock(import("../tools/foundation-pact-policy"), async (original) => {
  const { finishPactTrial } = await original();
  return {
    finishPactTrial(p, back) {
      finishPactTrial(
        {
          get state() {
            return p.state;
          },
          act: p.act,
          send: (i) =>
            p.send(
              i.type === "secretPact" && i.action === "yield"
                ? { type: "secretPact", action: "seize" }
                : i,
            ),
        },
        back,
      );
    },
  };
});
