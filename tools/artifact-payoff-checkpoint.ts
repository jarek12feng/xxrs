import { artifactGrowthCheckpoint } from "./artifact-growth-checkpoint";
import { goldenCompletionPlayer } from "./golden-completion-checkpoint";
/** Development-only earned blade, stopped before deployment. No user save access. */
export function artifactPayoffCheckpoint() {
  const p = goldenCompletionPlayer(artifactGrowthCheckpoint());
  p.work(60);
  p.herbs(12);
  p.send({
    type: "artifactGrowth",
    action: { kind: "claim", preparation: "herbs" },
  });
  p.until(
    () => !p.state.itemGrowth.golden.duel,
    () =>
      p.send({
        type: "artifactGrowth",
        action: {
          kind: "move",
          move: (["guard", "strike", "discern"] as const)[
            p.state.itemGrowth.golden.duel!.turn % 3
          ]!,
        },
      }),
    "claim blade",
    18,
  );
  if (p.state.itemGrowth.golden.blade !== "embryo")
    throw Error("Blade not earned");
  p.send({ type: "artifactGrowth", action: { kind: "attune" } });
  return p.state;
}
