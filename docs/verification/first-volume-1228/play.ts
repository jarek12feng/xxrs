import { counter } from "../counter";
// Continuous command runs for comparison with the separate browser playthroughs.
import {
  createPlayerGame,
  dispatch,
  type State,
  type Intent,
} from "../../../src/core";
import { offers } from "../../../src/first-volume/rules";
import { setting } from "../../../src/first-volume/presentation";
function enter(seed: number, sect: boolean, command: (s: State, c: Intent) => State) {
  let s = createPlayerGame("江畔", "wood", seed, "insightful", "male");
  for (const action of ["look", "boat", "ashore"])
    s = command(s, { type: "volume", step: s.qiJourney.volume!.step, action });
  for (const a of [
    "entry:unload",
    "entry:steady",
    "origin:peak",
    "entry:wakeShard",
    "inspect",
    "packAtFerry",
    "depart",
    "entry:seedShell",
    "depart",
    "entry:splitCone",
    "trail",
    "confront",
    "guard",
    "discern",
    "strike",
    "return",
    "entry:seek",
    "entry:careful",
    ...(sect
      ? ["entry:review", "entry:terms"]
      : ["entry:defer", "entry:contract"]),
  ] as const) {
    s = command(s, {
      type: a.includes(":") ? "qiJourney" : "adventure",
      action: a,
    } as Intent);
  }
  if (sect) s = command(s, { type: "join", branch: "dan" });
  return s;
}

export function play(
  main: string, seed: number, style: string,
  observe?: (s: State) => void,
  record?: (before: State, input: Intent, after: State) => void,
) {
  function command(s: State, c: Intent) {
    const t = dispatch(s, { ...c, id: "play-" + s.seen.length });
    if (t === s) throw Error("Rejected command " + JSON.stringify(c));
    record?.(s, c, t);
    return t;
  }
  const sect = style === "cold" || style === "break",
    cold = style === "cold",
    breaks = style === "break",
    give = style === "give";
  let s = enter(seed, sect, command),
    action = "",
    refines = 0,
    target = "",
    work = 0,
    min = Infinity,
    auto = 0;
  let challenges: string[] = [],
    lost: string[] = [],
    steps: string[] = [];
  for (let step = 0; step < 240; step++) {
    const v = s.qiJourney.volume!,
      { scene } = v,
      opts = offers(s),
      find = (id: string) => opts.find((x) => x.id === id),
      has = (id: string) => opts.some((x) => x.id === id && !x.blocked),
      first = (...ids: string[]) => ids.find(has) ?? "";
    const { herbs: grass, foundation: base, pills } = s,
      story = scene === "knock" ? setting(s).speech : "";
    min = Math.min(min, s.stones);
    if (scene === "duel") {
      if (v.turn === 0) challenges.push(v.foe);
      action = counter(opts);
      if (action === "auto") auto++;
    } else {
      switch (scene) {
        case "opening":
          action = main;
          break;
        case "lamp":
          action = cold ? "fight" : "pledge";
          break;
        case "promise":
          action = breaks || cold ? "leave" : "teach";
          break;
        case "cart":
          action = breaks ? "brace" : "push";
          break;
        case "cross":
          action = "save";
          break;
        case "wage":
          action = breaks || cold ? "sell" : "wage";
          break;
        case "letter":
        case "tea":
        case "visit":
        case "appointment":
          action = cold
            ? "no"
            : scene === "appointment" && (give || breaks)
              ? "pledge"
              : "yes";
          break;
        case "home": {
          action = first("rest", "learn", "refine", "orbit", "pill");
          if (!action && find("pill")?.blocked)
            action = v.flags.win1 && !v.flags.ready && s.stones >= 6 ? "gear" : "friends";
          if (!action && find("refine")) {
            target = grass < 2 ? "pick" : "money";
            action = "work";
          }
          if (!action && find("base") && base < 12)
            action = has("base") ? "base" : "work";
          if (!action)
            action = first("meet", "training", "brook", "enter", "sit");
          if (!action && find("enter")?.blocked.includes("辨隙")) target = "hunt";
          if (!action && find("enter")?.blocked.includes("石掌")) action = "gear";
          if (!action && (find("enter") || find("brook") || find("learn")))
            action = "work";
          if (!action && find("base") && !pills) action = "dose";
          if (!action) action = "work";
          if (action === "refine") refines++;
          break;
        }
        case "friends":
          action = first("rank", "back");
          break;
        case "orbit":
          action = first("wait", "pass");
          break;
        case "trial":
          action = sect ? "sect" : refines ? "wander" : "medicine";
          break;
        case "track":
          action = "go";
          break;
        case "spring":
          action = first("fight",main === "blade" ? "observe-bladeChip" : main === "spring" ? "observe-stoneSeed" : "observe-scaleDew") || opts.find(a=>a.id.startsWith("observe-"))!.id;
          break;
        case "roots":
          action = first("gather", cold || breaks ? "shed" : "pull");
          break;
        case "yield":
          action = give ? "plant" : "sell";
          break;
        case "stream":
          action = "fern";
          break;
        case "forge":
          action = first("contest", "yield");
          break;
        case "ironbank":
          action = first("return", "carry");
          break;
        case "gear":
          action = s.qiJourney.gates === 2 ? first("plan", "back") : first(main === "blade" ? "sword" : "vial", "iron", "back");
          break;
        case "cave":
          action = cold ? "race" : "share";
          break;
        case "rope":
          action = cold || breaks ? "take" : "guard";
          break;
        case "notes":
          action = cold || breaks ? "own" : "copy";
          break;
        case "sluice":
          action = "flow";
          break;
        case "knife":
          action = style === "yieldNotes" ? "give" : "fight";
          break;
        case "blade":
          action = cold ? "bind" : "free";
          break;
        case "door":
          action = first("friend", "enter");
          break;
        case "coffer":
          action = first(
            "help",
            "duel",
            "pursue",
            "brace",
            "skill",
            "rush",
            "leave",
          );
          break;
        case "split":
          action = first(give ? "gift" : "self", "self");
          break;
        case "dose":
          action = first(
            "brew",
            "read",
            "hill",
            "grow",
            "plant",
            "wait",
            "open",
          );
          if (!action) {
            target = find("brew") && grass < 4 ? "pick" : "money";
            action = "back";
          }
          break;
        case "work":
          action = target === "hunt" ? "hunt" : target === "pick" ? "pick" : first("core", "shed", "job8");
          target = "";
          break;
        case "brew":
        case "heat":
          action = "slow";
          break;
        case "hill":
          action = "true";
          break;
        case "ridge":
          action = "match";
          break;
        case "knock":
          action = /掌心渐热|迎面撞|余波先收/.test(story) ? "pulse0" : "pulse1";
          break;
        case "flight":
          action = first("pei", "cart");
          break;
        case "land":
          action = "next";
          break;
        default:
          throw Error(scene);
      }
      if (
        target &&
        scene === "home" &&
        ["pick", "money"].includes(target) &&
        !find("refine")
      )
        action = "work";
    }

    if (!has(action)) throw new Error(scene + " " + action);
    observe?.(s);
    steps.push(action);
    const next = command(s, { type: "volume", step: v.step, action });
    if (scene === "work") work += next.month - s.month;
    if (next.qiJourney.volume!.loss > v.loss) lost.push(v.foe);
    s = next;
    if (action === "next") break;
  }
  return {
    state: s,
    main,
    seed,
    style,
    work,
    min,
    auto,
    month: s.month,
    stones: s.stones,
    done: s.realm > 0,
    choice: s.story.choice,
    lost,
    challenges,
    steps,
  };
}
