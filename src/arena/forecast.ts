import type { previewArenaAction } from "../combat";

export const arenaWarnings = {
  draw: "同归判负",
  exhausted: "气势将尽，判负",
  timeout: "六合未胜，判负",
  certain: "此招必负",
  possible: "这招有落败之险",
};

/** Only the public ranges and warning enter automatic play. Never simulate a roll. */
export function arenaAutoForecast(preview: Pick<ReturnType<typeof previewArenaAction>, "forecast" | "risk"> | null) {
  if (!preview) return { disabled: true };
  const { forecast, risk } = preview;
  return {
    warning: risk ? arenaWarnings[risk] : undefined,
    forecast: {
      damage: forecast.enemyLoss[0], incoming: forecast.playerLoss[1],
      healing: forecast.healing[0], herbs: forecast.herbs[1],
    },
  };
}
