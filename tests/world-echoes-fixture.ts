import { goldenCompletionPlayer, goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";

export function departedSuSurveyFixture() {
  const player = goldenCompletionPlayer(goldenLateCheckpoint());
  for (const action of [
    { kind: "invite" },
    { kind: "meet" },
    { kind: "plan", approach: "ward" },
    { kind: "anchor" },
    { kind: "cross" },
    { kind: "share", sharing: "private" },
    { kind: "depart" },
  ] as const)
    player.send({ type: "goldenStory", action: { kind: "reunion", action } });
  return player.state;
}
