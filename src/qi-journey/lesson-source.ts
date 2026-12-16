import type { State } from "../world";

// The same technique can be learned by defeating the outer bronze guard.
// Once both paths are complete the save no longer identifies the teacher.
export function trainedWithSmith(q: State["qiJourney"]) {
  return q.people.smith && q.people.constructLesson && q.preparations[1]?.wander !== 3;
}
