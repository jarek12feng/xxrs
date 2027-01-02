import { counter } from "../docs/verification/counter";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { view } from "../src/second-volume/rules";
import { highView } from "../src/high-realms/rules";
import { offering } from "../src/insights/treasures";
import { cash } from "../src/economy/holdings";

function act(s: State, ...ids: string[]) {
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, { type: "volume", id: "chance-" + step, step, action });
    expect(next, action).not.toBe(s);
    expect(validState(next), action).toBe(true);
    s = next;
  }
  return s;
}

it("药谷失手只余散髓，读回后不能再许诺护根", () => {
  let valley: State | undefined;
  journey("spring", 3571, "fair", (s) => {
    if (s.second!.scene === "estate") valley ??= s;
  });
  const risk = view(valley!).list.find((a) => a.id === "claim")!;
  expect(risk.hint).toContain("失参根");
  const lost = act(valley!, "relicScout", "claim", "withdraw");
  const saved = migrateSave(JSON.parse(JSON.stringify(lost)));
  expect(view(saved).frame.story).toContain("散髓");
  let won = act(saved, "side", "claim");
  while (won.second!.duel) won = act(won, counter(view(won).list));
  expect(won.second!.scene).toBe("ore");
  expect(view(won).frame.story).toContain("没留下");
  expect(view(won).list.some((a) => a.id === "keep")).toBe(false);

});

it("外府先取印显示实价，先取经改守中，内府所争与之相反", () => {
  const scenes: Record<string, State> = {};
  run("blade", 81305, "friend", (s) => {
    if (!s.high!.duel) scenes[s.high!.scene] ??= s;
  });
  const sea = scenes.seal!;
  const cost = offering(sea, "tideSeal");
  expect(highView(sea).list.find((x) => x.id === "seal")!.hint).toContain(cash(cost.price));
  const seal = act(sea, "seal");
  const book = act(sea, "manual");
  expect(book.month - seal.month).toBe(12);
  expect(book.outerSea.method).toBe("clear");
  expect(seal.outerSea.method).toBe("none");
  expect(highView(scenes.forge!).frame.story).toContain("经页");
  const other = act(book, "mine");
  expect(highView(other).frame.story).toContain("沉印");
}, 30000);
