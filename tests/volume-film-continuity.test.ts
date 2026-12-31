import { expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import { run } from "../docs/verification/high-1229/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { createPlayerGame, dispatch, migrateSave, type State } from "../src/core";
import { volumeFilm } from "../src/high-realms/films";
import { heartMemory } from "../src/high-realms/heart-mirror";
import { highView } from "../src/high-realms/rules";
import FieldDecisions from "../src/second-volume/FieldDecisions.vue";
import { view } from "../src/second-volume/rules";

function checkLegacyCommands(s: State) {
  const retired = [
    { id: "old-cart", type: "shortLoop", action: "accept:cart" },
    { id: "old-job", type: "expedition", action: "accept" },
    { id: "old-gate", type: "nascentJourney", action: { kind: "halfOpen" } },
  ];
  for (const command of retired)
    expect(dispatch(s, JSON.parse(JSON.stringify(command)))).toBe(s);
}

it("成丹前有烛焰，出关后不必御剑，归山能直接接剑举灯", async () => {
  let chamber: State | undefined, crown: State | undefined;
  const { state } = journey("spring", 33041, "give", (s, action) => {
    if (action === "commit") chamber = s;
    if (s.second?.scene === "crown") crown = s;
  });
  checkLegacyCommands(createPlayerGame("江畔", "wood", 1937, "insightful", "male"));
  checkLegacyCommands(chamber!);
  checkLegacyCommands(state);
  expect(view(chamber!).frame.story).toContain("烛焰");
  expect(volumeFilm(chamber!, crown!)?.kind).toBe("golden");
  expect(crown!.qiJourney.volume!.last).toContain("金丹");
  expect(view(crown!).frame.story).toContain("鞘里");
  const field = (game: State) => renderToString(h(FieldDecisions, {
    game, actions: highView(game).list, locked: false,
  }));
  expect(await field(state)).toContain('data-field="home"');
  const step = state.qiJourney.volume!.step;
  const lamp = dispatch(state, { id: "take-sword", type: "volume", step, action: "home" });
  expect(volumeFilm(state, lamp)?.kind).toBe("homecoming");
  expect(lamp.month - state.month).toBe(2);
  expect(await field(migrateSave(JSON.parse(JSON.stringify(lamp)))!)).toContain('data-field="light"');
}, 20000);

it("越云、赴会、试雷的前兆和后果不依赖播放，心魔取自这个人的旧事", () => {
  const at: Record<string, State> = {};
  run("spring", 33041, "late", (s, action) => {
    if (s.high!.duel) return;
    const scene = s.high!.scene;
    if (scene === "test" && action !== "test") return;
    at[scene] ??= s;
  });
  const story = (scene: string) => highView(at[scene]).frame.story;
  checkLegacyCommands(at.note!);
  checkLegacyCommands(at.late!);
  expect(story("moon")).toContain("云壁");
  expect(story("ford")).toContain("飞舟");
  expect(at.witness.qiJourney.volume!.last).toContain("跪倒");
  expect(story("test")).toContain("倒影");
  const heart = migrateSave(JSON.parse(JSON.stringify(at.heart)))!;
  const memory = heartMemory(heart);
  expect(heart.qiJourney.volume!.last).toContain(memory.name);
  expect(highView(heart).frame.story).toContain(memory.story);
  expect(heart.nascentSoul.pills).toBe(1);
  expect(heart.high!.heart).toBeUndefined();
}, 45000);
