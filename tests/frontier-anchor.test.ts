import { expect, it } from "vitest";
import { frontierAnchor } from "../src/foundation-journey/frontier-anchor";
import { growthQuote } from "../src/foundation-journey/growth";
import { journeyOptions, journeyPresentation } from "../src/foundation-journey/view";
import { estateSnowDepartureCheckpoint } from "../tools/estate-snow-checkpoint";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";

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
