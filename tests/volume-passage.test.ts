// @vitest-environment happy-dom
import { effectScope, nextTick, ref, shallowReactive } from "vue";
import { useVolumePassage } from "../src/wayfaring/useVolumePassage";
import { beforeAll, expect, it } from "vitest";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, type State } from "../src/core";
import { offers } from "../src/first-volume/rules";
import { gameAudioScene } from "../src/audio-scene";
import { volumePassage } from "../src/wayfaring/volume-passage";
import { journeySound } from "../src/wayfaring/travel-audio";
import {
  heroArt,
  heroFlightAppearance,
  heroWalkSheet,
} from "../src/presentation/art";

const saves: Record<string, State> = {};
beforeAll(() => {
  play("blade", 7553, "fair", (s) => {
    if (
      s.qiJourney.volume!.scene === "home" &&
      offers(s).some((a) => a.id === "enter" && !a.blocked)
    )
      saves.home ??= s;
  });
  journey("spring", 3571, "give", (s) => {
    if (s.second?.scene === "crown") saves.crown ??= s;
    if (s.second?.scene === "roads") saves.roads ??= s;
    if (s.second?.scene === "oath") saves.oath ??= s;
  });
  run("blade", 81305, "friend", (s) => {
    const v = s.high!;
    if (v.duel || v.trip) return;
    saves[v.scene] ??= s;
    if (v.scene === "assembly" && v.power >= 599) saves.ship = s;
  });
}, 30000);

function travel(old: State, action: string) {
  const step = old.qiJourney.volume!.step;
  const game = dispatch(old, {
    type: "volume",
    action,
    step,
    id: "passage-" + step,
  });
  expect(game).not.toBe(old);
  const shot = volumePassage(
    old,
    game,
    action,
    "from.webp",
    "to.webp",
    "山外",
    true,
  );
  return { game, shot };
}

it("金丹出关亲自踏云后才飞往无名渡，落到岸边再选招，不另扣年月", () => {
  const { game, shot } = travel(saves.crown!, "fly");
  expect(game.month).toBe(saves.crown!.month);
  expect(shot).toMatchObject({fromName: "听松山", toName: "无名渡", scenery: {
    mode: "flight", departure: "from.webp", destination: "to.webp", landing: {y: 83},
  }});
});

it("下山沿溪步行，见爪痕改听山风，不再沿用洞府风铃", () => {
  const { game, shot } = travel(saves.home!, "enter");
  expect(shot?.scenery.mode).toBe("walk");
  expect(shot?.scenery.panorama).toContain("herb-trail");
  expect(shot?.scenery.verse).not.toContain("爪印");
  expect(shot?.scenery.arrivalNote).toContain("爪印");
  expect(heroWalkSheet(heroArt(game))).toContain("qi-walk");
  expect(gameAudioScene(game, "", "")).toEqual({
    music: "mystery",
    ambient: "mountain-wind",
  });
});

it.each([
  ["roads", "snow", "foundation", "sword-road", "雪岭剑冢"],
  ["roads", "estate", "foundation", "sword-road", "晴川灵药谷"],
  ["roads", "frontier", "foundation", "sword-road", "云外古阵"],
  ["assembly", "follow-palace", "golden", "cloud-road", "归潮深殿"],
  ["lands", "valley", "nascent", "void-road", "无春药谷"],
  ["lands", "stele", "nascent", "void-road", "无字碑林"],
  ["lands", "forgeLand", "nascent", "void-road", "铸天炉"],
  ["lands", "follow-starRuins", "nascent", "void-road", "回星墟"],
])(
  "%s 至 %s 服饰配乐按境界，神念有别于本体",
  (from, action, outfit, music, toName) => {
    const { game, shot } = travel(saves[from]!, action);
    expect(shot).toMatchObject({
      toName,
      projection: outfit === "nascent",
      scenery: {
        mode: "flight",
        departure: "from.webp",
        destination: "to.webp",
      },
    });
    expect(heroFlightAppearance(heroArt(game), game.realm).src).toContain(
      outfit + "-flight",
    );
    expect(journeySound(shot!.scenery, game.realm, false, false).music).toBe(
      music,
    );
    if (action === "snow")
      expect(gameAudioScene(game, "", "").ambient).toBe("snow-wind");
  },
);

it("赴会先乘舟至古渡，岸上听见水声，随舟过峡另有专场", () => {
  const { game, shot } = travel(saves.ship!, "attend");
  expect(shot).toMatchObject({
    toName: "外海古渡",
    scenery: { mode: "sail", boatLeavesOnApproach: true },
  });
  expect(gameAudioScene(game, "", "").ambient).toBe("waterside");
  expect(travel(game, "sail").shot).toBeUndefined();
});
it("查图、洞府观火与读档不启程，选路后才飞", () => {
  const { game, shot } = travel(saves.ship!, "paths");
  expect(shot).toBeUndefined();
  expect(travel(game, "visit-forgeEcho").shot).toBeUndefined();
  const { game: arrived, shot: flight } = travel(game, "visit-inkstone");
  expect(flight?.toName).toBe("山河砚池");
  expect(
    volumePassage(arrived, arrived, "visit-inkstone", "a", "b", "山外", false),
  ).toBeUndefined();
});

it.each([
  ["oath", "inquiry", true],
  ["roads", "snow", false],
])(
  "保存失败不播，重试成功只交接一次，结束与重读都不重播 %s",
  async (source, action, first) => {
    const scope = effectScope();
    const old = saves[source]!;
    const { game } = travel(old, action);
    let saved = false;
    const props = shallowReactive({
      game: old,
      act: async () => {
        if (saved) props.game = game;
        return saved;
      },
    });
    try {
      const stage = scope.run(() =>
        useVolumePassage(
          props,
          () => (props.game === old ? "from" : "to"),
          () => ({ title: "山中" }),
          ref<HTMLElement>(),
        ),
      )!;
      expect(await stage.act(action)).toBe(false);
      expect(stage.passage.value).toBeUndefined();
      expect(stage.firstFlight.value).toBe(false);
      saved = true;
      expect(await stage.act(action)).toBe(true);
      expect(stage.firstFlight.value).toBe(first);
      if (first) expect(stage.passage.value).toBeUndefined();
      else
        expect(stage.passage.value?.scenery).toMatchObject({
          departure: "from",
          destination: "to",
        });
      await stage.landed();
      props.game = old;
      await nextTick();
      props.game = game;
      await nextTick();
      expect(stage.passage.value).toBeUndefined();
      expect(stage.firstFlight.value).toBe(false);
    } finally {
      scope.stop();
    }
  },
);
