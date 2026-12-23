import { createGame, dispatch, type Intent } from "../src/core";
import { load, save } from "../src/save";
import { readSlot, writeSlot } from "../src/save-slots";
// Bundled only by the smoke-test harness; never included in the release.
(globalThis as any).desktopProbe = async (phase: string) => {
  const first = createGame("桌面存档验收", "sword", 42);
  const second = dispatch(first, {
    id: "desktop-test",
    type: "advance",
    activity: "work",
    months: 1,
  });
  if (phase === "write") {
    if ((await load()).state !== null)
      throw new Error("Test profile was not empty");
    await writeSlot("manual-1", first);
    await save(first);
    await save(second);
    return second;
  }
  if (
    phase !== "write" &&
    JSON.stringify(await readSlot("manual-1")) !== JSON.stringify(first)
  )
    throw new Error("Manual slot lost across restart");
  if (phase === "read") {
    const result = await load();
    if (
      JSON.stringify(result.state) !== JSON.stringify(second) ||
      result.recovered
    )
      throw new Error("Restart did not restore exact state");
    return result.state;
  }
  if (phase === "corrupt" || phase === "recovered") {
    if (phase === "corrupt")
      await new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("cultivation-life", 1);
        request.onsuccess = () => {
          const db = request.result,
            tx = db.transaction("saves", "readwrite");
          tx.objectStore("saves").put({ broken: true }, "current");
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      });
    const result = await load();
    if (
      JSON.stringify(result.state) !== JSON.stringify(first) ||
      !result.recovered
    )
      throw new Error("Previous snapshot recovery failed");
    return result.state;
  }
  throw new Error("Unknown phase");
};

// Executed in the test renderer only. Keep replay and equality checks outside timed I/O.
(globalThis as any).measureLateSave = async (tape: { intent: Intent; id: string }[]) => {
  let state = createGame("沈行舟", "sword", 127, "perceptive", "male");
  for (const { intent, id } of tape) {
    const next = dispatch(state, { ...intent, id });
    if (next === state) throw new Error("Replay stopped at " + id);
    state = next;
  }
  if (state.realm !== 3) throw new Error("Expected late game");
  const expected = JSON.stringify(state);
  await save(state);
  const writes: number[] = [], reads: number[] = [];
  for (let i = 0; i < 20; i++) {
    const start = performance.now();
    await save(state);
    const saved = performance.now();
    const loaded = await load();
    const end = performance.now();
    if (loaded.recovered || JSON.stringify(loaded.state) !== expected)
      throw new Error("Late save round trip failed");
    writes.push(saved - start);
    reads.push(end - saved);
  }
  const report = (values: number[]) => {
    values.sort((a, b) => a - b);
    return { median: (values[9] + values[10]) / 2, p95: values[18] };
  };
  return { month: state.month, bytes: new TextEncoder().encode(expected).length,
    samples: reads.length, writeMs: report(writes), readMs: report(reads) };
};
