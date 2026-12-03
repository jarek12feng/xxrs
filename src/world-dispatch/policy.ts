import { venueAuction } from "../auction";
import { auctionSchedule, venueIds } from "../auction/venues";
import { conclaveEdition } from "../conclave/calendar";
import { companionChronology } from "../golden-story/companion";
import { tideEdition, tideKnown } from "../tide-survey";
import type { State } from "../world";
import { worldSubscriptions, type WorldChannel, type WorldMessage, type WorldRecipient } from "./messages";

export function subscribesTo(recipient: WorldRecipient, channel: WorldChannel): boolean {
  const channels: readonly WorldChannel[] = worldSubscriptions[recipient];
  return channels.includes(channel);
}

/** The narrowest possible source list, before applying any relationship gates. */
export function messageRecipients(fact: WorldMessage): readonly WorldRecipient[] {
  switch (fact.kind) {
    case "auction-announced":
      if (fact.venue === "golden") return ["ye-wenling"];
      if (fact.venue === "foundation") return ["ye-zhao", "he-chong"];
      return ["yu-qing"];
    case "conclave-announced":
    case "su-survey-finished":
      return ["gu-cangyao", "ye-wenling"];
    case "tide-announced":
      return ["su-wanning", "gu-cangyao", "ye-wenling"];
    case "companion-milestone":
      return ["player"];
  }
}

export function canReceiveWorldMessage(s: State, recipient: WorldRecipient, fact: WorldMessage): boolean {
  if (!subscribesTo(recipient, fact.channel)) return false;
  switch (fact.kind) {
    case "auction-announced":
      if (fact.venue === "golden") return s.outerSea.met && s.treasures.goldenKnown;
      if (fact.venue === "market") return s.adventure.road.met && !!venueAuction(s, fact.venue);
      return s.secretPact.promisedMonth !== null && !!venueAuction(s, fact.venue);
    case "conclave-announced":
      return s.outerSea.met && s.outerSea.notice !== null;
    case "tide-announced":
      if (!tideKnown(s) || !s.outerSea.met) return false;
      if (recipient !== "su-wanning") return true;
      return s.social.gender === "male" && s.goldenStory.companionGoldenAt !== null &&
        s.goldenStory.companionConfirmedAt !== null && s.goldenStory.companionLetters.includes(4) &&
        (companionChronology({ ...s, month: fact.occurredAt + 1 })?.age ?? 6000) < 6000;
    case "companion-milestone":
      return s.realm === 2 && s.social.met && s.foundationJourney.contact !== "none";
    case "su-survey-finished":
      return tideKnown(s) && s.outerSea.met && s.goldenStory.reunion.stage === "departed";
  }
}

function positiveInt(value: number) {
  return Number.isSafeInteger(value) && value >= 1;
}

/** Validate dates against the original domain calendars, without re-evaluating old visibility. */
export function validWorldMessage(s: State, fact: WorldMessage): boolean {
  if (!fact || !Number.isSafeInteger(fact.occurredAt) || fact.occurredAt < 0 ||
      fact.occurredAt > s.month || !Number.isSafeInteger(fact.occurredAt + 1)) return false;

  switch (fact.kind) {
    case "auction-announced": {
      if (!venueIds.includes(fact.venue) || !positiveInt(fact.edition)) return false;
      const planned = auctionSchedule(fact.opens, fact.venue);
      return fact.channel === "market" && fact.id === `auction:${fact.venue}:${fact.edition}:announced` &&
        fact.edition === planned.number && fact.opens === planned.opens &&
        fact.closes === planned.closes && fact.occurredAt === planned.announces;
    }
    case "conclave-announced": {
      if (!s.outerSea) return false;
      const planned = conclaveEdition(s, fact.edition);
      return !!planned && fact.channel === "sect" && fact.id === `conclave-tournament:${fact.edition}:announced` &&
        fact.opens === planned.openAt && fact.closes === planned.closeAt && fact.occurredAt === planned.announceAt;
    }
    case "tide-announced": {
      if (!positiveInt(fact.edition)) return false;
      const planned = tideEdition(fact.edition);
      return !!s.outerSea && tideKnown(s) && fact.channel === "ruins" && fact.id === `tide:${fact.edition}:announced` &&
        fact.opens === planned.opens && fact.closes === planned.closes && fact.occurredAt === planned.announces;
    }
    case "companion-milestone":
      return s.social?.met === true && (s.social.metMonth ?? Infinity) <= fact.occurredAt &&
        fact.channel === "personal" && [1, 2, 3, 4, 5, 6].includes(fact.newsId) &&
        fact.id === `companion:${fact.newsId}:${fact.occurredAt}` &&
        (fact.newsId === 4 ? fact.goldenAt === fact.occurredAt : fact.goldenAt === null);
    case "su-survey-finished": {
      if (!positiveInt(fact.edition)) return false;
      const planned = tideEdition(fact.edition);
      return !!s.outerSea && tideKnown(s) && s.goldenStory?.reunion?.stage === "departed" &&
        fact.channel === "personal" && fact.id === `su-survey:${fact.edition}:finished` &&
        ["together", "alone"].includes(fact.outcome) &&
        fact.occurredAt >= planned.opens && fact.occurredAt <= planned.closes;
    }
    default:
      return false;
  }
}
