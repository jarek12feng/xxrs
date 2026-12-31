import { expect, it } from "vitest";
import { lastAnswer } from "../src/qi-journey/first-answer";
it("旧档没有回答时不杜撰，四种选择各有三种去向",()=>{
  expect(lastAnswer("unspoken","stay")).toBeUndefined();
  const answers = (["kin","life","world","quiet"] as const).flatMap(motive =>
    (["ascend","stay","teach"] as const).map(ending => lastAnswer(motive,ending)?.now));
  expect(new Set(answers).size).toBe(12);
});
