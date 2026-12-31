import { expect, it } from "vitest";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, type State } from "../src/core";
import { momentFilm } from "../src/threshold/moment";
import { score } from "../src/first-volume/presentation";
import { heroPoseArt } from "../src/presentation/art";
import { volumeFilm } from "../src/high-realms/films";
import { highMusic } from "../src/high-realms/rules";
import { corePulse } from "../src/ascension/core-pulse";

it("三次破境从实际前后状态取寿元和衣冠，同档回看不重复庆贺，借雷多响一声", () => {
  const films: string[] = [];
  const signs: string[] = [];
  const observe = () => {
    let previous: State | undefined;
    return (s: State) => {
      if (previous && previous.realm < s.realm) {
        const film = volumeFilm(previous,s)!;
        expect(film.beforeSeated).toBe(heroPoseArt(previous,"meditate"));
        expect(film.years).toBe((s.limit - previous.limit) / 12);
        expect(volumeFilm(s,s)).toBeUndefined();
        films.push(film.kind);
      }
      previous = s;
    };
  };
  const first = observe(), second = observe(), high = observe();
  play("blade",56231,"fair",s => {
    first(s);
    const v = s.qiJourney.volume!;
    if (v.scene === "knock") expect(score(s)).toEqual({
      music: v.strain ? "sealed-depths" : "grand-gate", ambient: null
    });
  });
  journey("blade",56231,"fair",s => {
    second(s);
    const reading = corePulse(s);
    if (reading) {
      signs.push(reading.sign);
      expect(reading.options.find(o => o.strain <= 0)?.id)
        .toBe(["apart","leaking"].includes(reading.sign) ? "method" : "split");
    }
  },true,false,false,"friends");
  run("blade",56231,"friend",s => {
    high(s);
    if (s.high!.scene === "afterbolt") {
      expect(highMusic(s)).toBe("grand-thunder");
      for (const action of ["keepThunder","divideThunder"]) {
        const next = dispatch(s,{type:"volume",step:s.qiJourney.volume!.step,id:"bell-" + action,action});
        const film = momentFilm(s,next,action);
        expect(film?.kind).toBe("moment");
        if (film?.kind !== "moment") throw Error(action);
        expect(film.moment).toMatchObject({shot:"mind",music:"cinema-river",method:"blade",shadow:false});
        expect(film.moment.cues.filter(([,cue])=>cue==="ward-bell")).toHaveLength(action==="keepThunder"?2:1);
        expect(next.month).toBe(s.month);
      }
    }
    if (s.high!.scene === "emerge") expect(highMusic(s)).toBe("sky-reply");
  });
  expect(films).toEqual(["foundation","golden","nascent"]);
  expect(signs.length).toBeGreaterThanOrEqual(2);
},30000);
