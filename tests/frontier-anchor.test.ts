import { expect, it } from "vitest";
import { backflowAction, frontierAnchor } from "../src/foundation-journey/frontier-anchor";
import { growthQuote } from "../src/foundation-journey/growth";
import { journeyOptions, journeyPresentation } from "../src/foundation-journey/view";
import { estateSnowDepartureCheckpoint } from "../tools/estate-snow-checkpoint";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";

it("逆水步只用于古道整备，不能冒领、绕过修为门槛或重做", () => {
  const player = journeyPlayer(estateSnowDepartureCheckpoint(false));
  player.act({kind:"travel", destination:"frontier"});
  const s = player.state;
  expect(player.act(backflowAction)).toBe(s);
  s.qiJourney.traces = ["mortar"];
  expect(player.act(backflowAction)).toBe(s);
  s.qiJourney.traces = ["moss"];
  const estate = estateSnowDepartureCheckpoint(false);
  estate.qiJourney.traces = ["moss"];
  expect(growthQuote(estate, {...backflowAction, route:"estate"}).error).toBeTruthy();
  const early = structuredClone(s);
  early.foundationJourney.cultivation = 199;
  expect(growthQuote(early, backflowAction).error).toContain("筑基中期");
  const novice = structuredClone(s);
  novice.journey.main = null;
  novice.journey.relics = {sword:0,vial:0};
  expect(growthQuote(novice, backflowAction).error).toContain("二阶灵器");
  expect(growthQuote(s, {...backflowAction, method:"supplies"})).toMatchObject({months:1, herbs:2, ward:1, stones:20});
  expect(growthQuote(s, {...backflowAction, method:"service"})).toMatchObject({months:1, stones:300});
  expect(growthQuote(s, backflowAction)).toMatchObject({months:2, herbs:0, ward:0, stones:0, error:""});
  const prepared = player.act(backflowAction);
  expect(prepared.month).toBe(s.month + 2);
  expect(player.act(backflowAction)).toBe(prepared);
  expect(player.act({...backflowAction, method:"service"})).toBe(prepared);
});

it("初到古道时，陶泊说岸边见闻，探路计划成立后才点出苏婉宁的队伍", () => {
  const s = journeyCheckpoint();
  const q = s.foundationJourney;
  q.location = "frontier";
  q.ferry = 4;
  const report = () => journeyOptions(s, "journey").find(o => o.action.kind === "report")?.label;
  expect(report()).toContain("探路船");
  expect(journeyPresentation(s).speaker).toBe("陶泊");
  expect(journeyPresentation(s).speech).toContain("叶子");
  q.heroine.expedition = true;
  expect(report()).toContain("苏婉宁");
});

it.each(["swift", "careful"] as const)("古道 %s 的石上痕迹按实际取舍和结算保留", choice => {
  const player = journeyPlayer(estateSnowDepartureCheckpoint(false));
  player.act({kind:"travel", destination:"frontier"});
  while (player.state.stones < 760) player.send({type:"advance", activity:"work", months:3});
  player.act({kind:"routePrepare", route:"frontier", method:"service"});
  const before = player.state;
  player.act({kind:"routeChoose", route:"frontier", choice});
  const chosen = player.state;
  expect(before.stones - chosen.stones).toBe(choice === "careful" ? 80 : 0);
  expect(chosen.month).toBe(before.month);
  expect(frontierAnchor(chosen.foundationJourney).text).toContain(choice === "careful" ? "铜楔" : "止步刻痕");
  player.fight("frontier");
  player.act({kind:"routeProcess",route:"frontier",method:"self"});
  const old = player.state;
  const revisit = {kind:"routeRevisit",route:"frontier"} as const;
  const expected = growthQuote(old,revisit).settlement.reward.stones;
  const returner = journeyPlayer(old);
  returner.act(revisit);
  expect(returner.state.stones - old.stones).toBe(expected);
  expect(frontierAnchor(returner.state.foundationJourney).text).toContain(choice === "careful" ? "连成一笔" : "画了箭");
  expect(growthQuote(returner.state,revisit).error).toBeTruthy();
});
