import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

const { readWindowLayout, windowBounds, writeWindowLayout } =
  createRequire(import.meta.url)("../desktop/window-layout.cjs");

it.each([
  { width: 1024, height: 543 }, // 1280×720 at 125%, allowing for a taskbar.
  { width: 853, height: 448 }, // 1280×720 at 150%, allowing for a taskbar.
])("fits the saved desktop geometry into a $width×$height working area", (size) => {
  const area = { x: -1200, y: 32, ...size };
  const previous = { x: 1120, y: 720, width: 1440, height: 960 };
  const result = windowBounds(area, previous);
  expect(result).toEqual({
    x: area.x, y: area.y, width: area.width, height: area.height,
    minWidth: 800, minHeight: Math.min(450, area.height),
  });
});

it("centers the default 16:9 frame and preserves a fitting window on another monitor", () => {
  expect(windowBounds({ x: 0, y: 0, width: 1920, height: 1040 })).toMatchObject({
    x: 240, y: 115, width: 1440, height: 810,
  });
  const saved = { x: -1010, y: 70, width: 1000, height: 550 };
  expect(windowBounds({ x: -1280, y: 30, width: 1280, height: 700 }, saved)).toMatchObject(saved);
});

it("recovers from corrupt preferences and overwrites only the window layout file", () => {
  const root = mkdtempSync(join(tmpdir(), "xxrs-window-layout-"));
  const layoutFile = join(root, "window-layout.json");
  try {
    writeFileSync(layoutFile, "{");
    expect(readWindowLayout(layoutFile)).toBeUndefined();
    writeFileSync(layoutFile, JSON.stringify({ mode: "fullscreen", bounds: { x: 0, y: 0, width: -6, height: 800 } }));
    expect(readWindowLayout(layoutFile)).toBeUndefined();
    const bounds = { x: -100, y: 40, width: 820, height: 480 };
    for (const mode of ["fullscreen", "maximized", "windowed"]) {
      writeWindowLayout(layoutFile, { mode, bounds });
      expect(readWindowLayout(layoutFile)).toEqual({ mode, bounds });
    }
    const fromMaximized = { mode: "fullscreen", bounds, restoreMaximized: true };
    writeWindowLayout(layoutFile, fromMaximized);
    expect(readWindowLayout(layoutFile)).toEqual(fromMaximized);
    writeWindowLayout(layoutFile, { ...fromMaximized, restoreMaximized: "false" });
    expect(readWindowLayout(layoutFile)).toEqual({ mode: "fullscreen", bounds });
    writeWindowLayout(layoutFile, { ...fromMaximized, mode: "windowed" });
    expect(readWindowLayout(layoutFile)).toEqual({ mode: "windowed", bounds });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
