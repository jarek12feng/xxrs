import type { Option } from "../chapter";
import type { State } from "../world";
import { winterPact } from "../winter-pact";

function specialtyFor(game: State) {
  switch (game.pending?.kind) {
    case "crossing":
      return { sturdy: "endure", insightful: "decipher", perceptive: "sense" }[game.aptitude];
    case "letter":
      return "read";
    case "visit":
      if (game.root >= 8) return "heal";
      if (game.wisdom >= 8) return "lesson";
  }
}

// Only the dialogue display is reordered. Saves and commands use the original ids.
export function presentedEventChoices(game: State | null | undefined, choices: readonly Option[]) {
  const kind = game?.pending?.kind;
  if (!game || !kind || kind === "relic") return { options: choices, exit: [] };

  const exitId = kind === "crossing" ? "withdraw" : kind === "departure" ? "stay" : undefined;
  const options = choices.filter(o => o.id !== exitId);
  const exit = choices.filter(o => o.id === exitId).map(o => {
    if (kind === "departure") return { ...o, confirm: "让陆迟独自赴约" };
    if (game.story.choice !== "missed" && options.some(p => !p.disabled))
      return { ...o, confirm: "退出石阵，让陆迟先行" };
    return o;
  });

  const pact = kind === "crossing" ? winterPact(game)?.route : undefined;
  const specialty = specialtyFor(game);
  function rank(option: Option) {
    if (option.disabled) return 3;
    if (option.id === pact || option.id === "protect") return 0;
    return option.id === specialty ? 1 : 2;
  }
  return { options: options.sort((a, b) => rank(a) - rank(b)), exit };
}
