const { readFileSync, renameSync, writeFileSync } = require("node:fs");

function readWindowLayout(file) {
  try {
    const value = JSON.parse(readFileSync(file, "utf8"));
    const bounds = value?.bounds;
    if (
      !bounds ||
      ![bounds.x, bounds.y, bounds.width, bounds.height].every(Number.isSafeInteger) ||
      bounds.width <= 0 || bounds.height <= 0 ||
      !["windowed", "maximized", "fullscreen"].includes(value.mode)
    ) return undefined;
    const layout = { bounds, mode: value.mode };
    if (value.mode === "fullscreen" && value.restoreMaximized === true)
      layout.restoreMaximized = true;
    return layout;
  } catch {
    return undefined;
  }
}

function writeWindowLayout(file, layout) {
  try {
    writeFileSync(file + ".tmp", JSON.stringify(layout));
    renameSync(file + ".tmp", file);
  } catch {
    // A read-only or full profile should not prevent the window from closing.
  }
}

function windowBounds(area, saved) {
  const minWidth = Math.min(800, area.width);
  const minHeight = Math.min(450, area.height);
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  const width = clamp(saved?.width ?? 1440, minWidth, area.width);
  const height = clamp(saved?.height ?? Math.round(width * 9 / 16), minHeight, area.height);
  const x = clamp(saved?.x ?? area.x + Math.round((area.width - width) / 2), area.x, area.x + area.width - width);
  const y = clamp(saved?.y ?? area.y + Math.round((area.height - height) / 2), area.y, area.y + area.height - height);
  return { x, y, width, height, minWidth, minHeight };
}

module.exports = { readWindowLayout, windowBounds, writeWindowLayout };
