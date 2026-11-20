import { expect,it } from "vitest";
import { migrateSave } from "../src/core";
import { milestones,stage } from "../src/playtest/record";
import middle from "../docs/nascent-journey-20261120/normal-month3853.json";
import completed from "../docs/nascent-final-audit-20261120/full-lamp.json";

it("可从正常档的变化记录五个节点，载入前已有的结果不会重复计时",()=>{
  const before=migrateSave(middle), after=migrateSave(completed);
  after.nascentJourney.ending.outcome="none";
  expect(stage(before)).toBe("元婴中期");
  expect(milestones(before,after)).toEqual(expect.arrayContaining(["取得第二份机缘","两岸试航接舟","半开天门","依据小试改图","元婴圆满"]));
  expect(milestones(after,after)).toEqual([]);
});
