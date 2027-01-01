import { beforeAll, expect, it } from "vitest";
import { dispatch, type State } from "../src/core";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { offers } from "../src/first-volume/rules";
import { setting } from "../src/first-volume/presentation";
import { view } from "../src/second-volume/rules";
import { highView } from "../src/high-realms/rules";
import { secretAt } from "../src/nascent-journey/sky-road";
import { challenges } from "../src/insights/bearings";
import { corePulse } from "../src/ascension/core-pulse";
import { cash } from "../src/economy/holdings";

const at: Record<string, State> = {};
const copy = (k: string) => structuredClone(at[k]!);
function act(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  const next = dispatch(s, {
    type: "volume",
    action,
    step,
    id: "road-" + step,
  });
  expect(next).not.toBe(s);
  return next;
}
beforeAll(() => {
  play("blade", 3571, "fair", (s) => {
    if (s.qiJourney.volume?.scene === "home" && s.qiJourney.gates === 1)
      at.home = s;
  });
  journey("blade", 3571, "fair", (s, a) => {
    if (a === "start" || a === "commit") at[a] = s;
  });
  run("blade", 56231, "friend", (s) => {
    if (!s.high!.duel) at[s.high!.scene] ??= s;
  });
}, 30000);
it("开炉前同时列出缺钱与缺草", () => {
  const s = copy("home");
  s.qiJourney.volume!.scene = "dose";
  s.qiJourney.volume!.flags.herb = true;
  Object.assign(s, { stones: 16, herbs: 3, sense: 8, study: 4 });
  expect(offers(s).find((a) => a.id === "brew")?.blocked).toMatch(
    /8 石.*1 株草/,
  );
});
it("凝丹护持照本次实收预告，免单不再要求买丹", () => {
  const s = copy("start"),
    g = s.goldenCore;
  g.guard = g.guardCredit = false;
  s.workshop.ward = 0;
  s.stones = 28;
  expect(view(s).list.find((a) => a.id === "buyWard")?.hint).toMatch(
    /180 石.*1 月.*152 石/,
  );
  g.guardCredit = true;
  expect(view(s).list.some((a) => a.id === "buyWard")).toBe(false);
  expect(view(s).list.find((a) => a.id === "guard")?.blocked).toBe("");
});
it("成丹无紊乱失手只报实得体悟，体悟满后不多算", () => {
  const s = copy("commit");
  s.ascension!.strain = 0;
  s.goldenCore.guard = false;
  s.goldenCore.attempts = 0;
  s.seed = 15872;
  const n = act(s, "commit");
  expect(n.realm).toBe(1);
  expect(n.qiJourney.volume!.last).toContain("行气无误");
  expect(n.qiJourney.volume!.last).toContain(n.goldenCore.lastChance + "%");
  expect(n.qiJourney.volume!.last).toContain("体悟 +5");
  s.goldenCore.attempts = 2;
  s.ascension!.strain = 2;
  expect(act(s, "commit").qiJourney.volume!.last).not.toMatch(
    /行气无误|体悟 \+5/,
  );
});
it("只回放实际失手的那一息，强推不误报错选", () => {
  let s = copy("start");
  s.goldenCore.guard = false;
  s = act(act(s, "start"), "method");
  const pulse = corePulse(s)!;
  s = act(s, pulse.sign === "apart" ? "split" : "method");
  s = act(s, "press");
  s.seed = 15872;
  expect(act(s, "commit").qiJourney.volume!.last).not.toContain("第三息");
  const n = copy("commit");
  n.seed = 15872;
  n.goldenCore.guard = false;
  n.ascension!.strain = 2;
  n.ascension!.history = [
    "起手，紊乱 0。",
    "两脉相冲，紊乱 2。",
    "丹纹合拢，紊乱 2。",
  ];
  expect(act(n, "commit").qiJourney.volume!.last).toContain("第二息");
});
it("入席前能知道合拍自付数，与落槌报价一致", () => {
  const s = copy("auction");
  s.high!.bond = "su";
  s.high!.funds.su = 9600;
  const bid = highView(s).list.find((a) => a.id === "bid")!;
  const joint = highView(act(s, "bid")).list.find((a) => a.id === "joint")!;
  expect(bid.hint).toContain("合拍自付" + cash(joint.price!));
});
it("试排先见代押与验印合计，开门线索紧跟收念", () => {
  const s = copy("gate");
  s.estate!.upper = 0;
  const v = s.high!;
  v.trip = { place: "skyWall", step: secretAt("skyWall").path.length, side: 0 };
  expect(highView(s).list.find((a) => a.id === "study")?.hint).toMatch(
    /神念.*7 月/,
  );
  v.trip = { place: "paths", step: 0, side: 0 };
  const first = highView(s).list.find((a) => a.id.startsWith("visit-"))!;
  expect(first.text).toContain("界外双峰");
  expect(first.id).toBe("visit-skyWall");
});
it("初出关的传书分开读，未接猎蛟前不作迎敌推荐", () => {
  const s = copy("emerge"),
    p = highView(s);
  expect(p.frame.story).not.toMatch(/少年|秦照晚/);
  expect(p.list.find((a) => a.id === "teachOne")?.section).toBe("师门");
  expect(
    challenges(s, [
      {
        id: "huntHorn",
        blocked: "",
        section: "集市",
        foe: { name: "寒潭鳞蛟", kind: "beast" },
      },
    ]),
  ).toEqual([]);
});
it("船信交代已到与末船当下能做的事", () => {
  const s = copy("home"),
    v = s.qiJourney.volume!;
  s.month = 204;
  v.economy.vault = 144;
  v.flags.trial = true;
  s.qiJourney.essence = false;
  s.qi = 321;
  delete v.flags.tome;
  delete v.flags.cutoff;
  delete v.flags.yanDead;
  expect(setting(s).speech).toMatch(/已到.*石涧/);
});
