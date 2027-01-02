import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { volumeFilm } from "../src/high-realms/films";

let lastBolt = "";
const entry: Record<string, State> = {};
beforeAll(() => {
  run("blade", 1937, "friend", (s, action) => {
    const v = s.high!;
    if (v.trip) return;
    if (["storm3", "north", "note", "one", "beyond"].includes(v.scene))
      entry[v.duel ? v.scene + "Turn" : v.scene] = s;
    if (v.scene === "storm3" && v.duel) lastBolt = action;
  });
}, 60000);

function cut(from: State, action: string, kind: string) {
  const step = from.qiJourney.volume!.step;
  const to = dispatch(from, { type: "volume", id: "screen-" + step, action, step });
  expect(volumeFilm(from, to)?.kind).toBe(kind);
  const again = migrateSave(JSON.parse(JSON.stringify(to)))!;
  expect(again.month).toEqual(from.month);
  expect(again.qiJourney.volume!.last).toEqual(to.qiJourney.volume!.last);
  expect(volumeFilm(again, again)).toBeUndefined();
  return again;
}

it("渡劫前听见渡钟，雷后分念护钟，北台接住贺崇起势", () => {
  expect(highView(entry.storm3!).frame.story).toContain("渡钟");
  const born = cut(entry.storm3Turn!, lastBolt, "nascent");
  expect(born.qiJourney.volume!.last).toContain("元婴出窍");
  expect(highView(born).frame.story).toContain("钟索");
  expect(highView(entry.north!).frame.story).toContain("一滴水");
  const duel = cut(entry.north!, "north", "north");
  expect(duel.high!.duel!.turn).toBe(0);
  expect(duel.qiJourney.volume!.last).toContain("水滴离剑");
});

it("循神念开闸后，从回执认出变色的一岸和神石的五道投影，神石尚未入手", () => {
  const old = entry.note!;
  expect(highView(old).frame.story).toContain("神念");
  expect(highView(old).list.find(a => a.id === "open")?.text).toContain("掌印");
  const opened = cut(old, "open", "halfGate");
  const film = volumeFilm(old, opened)!;
  const text = opened.qiJourney.volume!.last;
  expect(text).toContain(film.nearDark ? "近岸三灯尽灭" : "远岸三灯转青");
  expect(text).toContain("定界神石");
  expect(text).toContain("五道投影");
  expect(opened.high!.marks).not.toContain("sharp");
  expect(highView(opened).list.some(a => a.id === "anchor")).toBe(true);
});

it("归一与跨门分成两个落点，收卷后不再推进", () => {
  expect(highView(entry.one!).frame.story).toContain("药舟");
  const gate = cut(entry.one!, "sign", "oneness");
  expect(gate.high!.power).toBe(2400);
  expect(gate.high!.homeward?.child).toBeTruthy();
  expect(gate.qiJourney.volume!.last).toContain("石阶");
  expect(gate.status).toBe("alive");
  expect(highView(entry.beyond!).frame.story).toContain("拨桨");
  const end = cut(entry.beyond!, "ascend", "ascend");
  expect(end.status).toBe("complete");
  expect(end.result).toContain("踏过天门");
});
