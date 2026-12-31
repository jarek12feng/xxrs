import { expect, it } from "vitest";
import { createGame, type State } from "../src/core";
import { socialConversation } from "../src/social-conversation";
import { acquaintances } from "../src/timeline/people";
import {
  personalContacts,
  personalReplies,
  outgoingLetter,
  type PersonalTopic,
} from "../src/correspondence/personal";
import {
  ceremonyOpening,
  ceremonyConversation,
  courtGuests,
  covenantMeal,
} from "../src/nascent-soul/occasion-conversations";
import { nascentGuests } from "../src/nascent-soul/rules";
import { companionContact } from "../src/nascent-soul/contact";
import { contactBoundary } from "../src/ties/record";

// These are read-only projections. Vary just the facts read by each speaker,
// without inventing commands to play incompatible histories in a single save.
const name = "苏婉宁";
const routes = ["ordinary", "friends", "promised", "wait", "apart", "release", "spouse", "crew", "married"] as const;
function atCourt(route: typeof routes[number]) {
  const s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  s.realm = 3;
  s.pending = null;
  s.month = 1500;
  Object.assign(s.social, { met: true, metMonth: 600, bonded: ["promised", "wait", "apart", "spouse"].includes(route) });
  Object.assign(s.foundationJourney, { reunion: true, whereabouts: "returned", contact: "letters" });
  Object.assign(s.nascentSoul, { emerged: true, guests: [name, "青岳宗当值执事"], celebration: "simple" });
  if (route === "friends") s.social.answers.pledge = "friends";
  if (route === "wait" || route === "apart" || route === "release") s.ties = { choice: route, decided: 800 };
  if (route === "promised") s.foundationJourney.bond = "promised";
  if (route === "spouse") s.nascentSoul.ceremony = "married";
  if (route === "crew" || route === "married") s.ties = { voyage: { start: 900, route } };
  return s;
}

function answer(s: State, topic: PersonalTopic) {
  const letter = outgoingLetter(s, { kind: "write", recipient: "su", topic });
  s.correspondence.letters = [{ ...letter, received: s.month - 1 }];
  return personalReplies(s)[0]!;
}

it.each(routes)("%s 的近讯、相见和回信在已知寿限前后同月切换", route => {
  const s = atCourt(route);
  for (const confirmed of [false, true]) {
    if (confirmed) Object.assign(s.goldenStory, { companionGoldenAt: 1560, companionConfirmedAt: 1570, companionLetters: [4] });
    const horizon = confirmed ? 500 : 200;
    for (const delta of [-1, 0, 1]) {
      s.month = s.social.metMonth! + (horizon - 24) * 12 + delta;
      const present = delta < 0;
      const expected = present ? name : "药路驿使";
      const entry = acquaintances(s).find(r => r.name === name)!;
      expect(entry.status).toContain(present ? (horizon - 1) + "岁" : "近讯未至");
      expect(entry.trace).not.toMatch(/身故|寿尽|去世/);
      expect(socialConversation(s).length > 0).toBe(present);
      expect(nascentGuests(s).includes(name)).toBe(present);
      expect(!!covenantMeal(s)).toBe(present && route === "spouse");
      for (const revisit of [false, true]) {
        expect(courtGuests(s, revisit).includes(name)).toBe(present);
        expect(!!ceremonyOpening(s, name, revisit)).toBe(present);
        expect(!!ceremonyConversation(s, name, revisit).length).toBe(present);
      }
      for (const topic of ["greeting", "inquiry"] as const) {
        const reply = answer(s, topic);
        expect(reply.sender).toBe(expected);
        expect(reply.body.includes("夫君")).toBe(present && route === "spouse");
      }
      expect(s.nascentSoul.guests).toEqual([name, "青岳宗当值执事"]);
    }
  }
});

it.each(["home", "rescued", "returned", "away", "shelter", "missing"] as const)("%s 约期末月与到期时按实际行踪找人", where => {
  const s = atCourt("spouse");
  s.foundationJourney.whereabouts = where;
  for (const age of [119, 120, 121]) {
    s.nascentSoul.contactedAt = s.month - age;
    const visible = !["missing", "shelter"].includes(where) && (where !== "away" || age <= 120);
    expect(companionContact(s).invitationCurrent).toBe(age <= 120);
    expect(!!covenantMeal(s)).toBe(visible);
    expect(courtGuests(s, true).includes(name)).toBe(visible);
    expect(answer(s, "inquiry").sender === name).toBe(visible);
  }
});

it.each(["pact", "defend", "betray", "storm"] as const)("%s 北台丧讯、证词与交割后，旧信不把故人带回私席", cause => {
  const s = atCourt("married");
  for (const proof of [undefined, "record", "testify"] as const) {
    for (const deed of [undefined, "escort", "returnSeal"] as const) {
      if (!proof && deed) continue;
      s.ties!.loss = { cause, at: 1000, heard: 1100, proof, deed };
      expect(courtGuests(s, true)).toEqual(["青岳宗当值执事"]);
      expect(personalContacts(s)).toEqual([]);
      expect(answer(s, "greeting").sender).toBe("药路驿使");
      expect(socialConversation(s)).toEqual([]);
      if (!proof) expect(contactBoundary(s)).toContain("证词");
    }
  }
});
