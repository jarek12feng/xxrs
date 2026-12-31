import { expect, it } from "vitest";
import { dispatch } from "../src/core";
import { openingRun } from "../tools/opening-pace";

import { circulationStudy } from "../src/qi-cultivation/first-breath";

const fresh = openingRun("blade", false);

it("研读按悟性安排一至两月，不越过家书、待办和余寿", () => {
  const start = { ...fresh.finish, study: 0, wisdom: 6 };
  expect(circulationStudy(start)).toEqual({ months: 2, gain: 2, due: false });
  expect(circulationStudy({ ...start, wisdom: 8 })).toEqual({ months: 1, gain: 2, due: false });
  const read = { type: "advance", activity: "study", months: 2, id: "two" } as const;
  const result = dispatch(start, read);
  expect(result.study).toBe(2);
  expect(result.month).toBe(start.month + 2);
  expect(dispatch(result, read)).toBe(result);
  expect(circulationStudy(result)).toBeNull();
  const due = { ...start, month: 11, age: start.age + 11 - start.month };
  expect(circulationStudy(due)).toEqual({ months: 1, gain: 1, due: true });
  const stopped = dispatch(due, { ...read, months: 1 });
  expect(stopped.pending).toBeTruthy();
  expect(stopped.month).toBe(12);
  expect(stopped.study).toBe(1);
  expect(circulationStudy(stopped)).toBeNull();
  expect(circulationStudy({ ...start, age: start.limit - 1 })).toBeNull();
});
