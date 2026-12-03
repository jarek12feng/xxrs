import type { State } from "../world";
import { settleWorldMonth, type WorldTransition } from "../world-evolution";
import {
  canReceiveWorldMessage,
  messageRecipients,
  subscribesTo,
  validWorldMessage,
} from "./policy";
import type { RoutedMessage, WorldMessage, WorldRecipient } from "./messages";
export {
  worldChannels,
  worldSubscriptions,
  type RoutedMessage,
  type WorldDispatch,
  type WorldMessage,
  type WorldRecipient,
} from "./messages";

const factsPerKind = 8;
const factKinds = 5;

function compareMessages(a: RoutedMessage, b: RoutedMessage) {
  return a.knownAt - b.knownAt || a.fact.id.localeCompare(b.fact.id, "en");
}

function fromTransition(event: WorldTransition): WorldMessage | null {
  const dated = { id: event.id, occurredAt: event.month };
  switch (event.kind) {
    case "auction":
      return event.phase === "announced" ? {
        ...dated, kind: "auction-announced", channel: "market", venue: event.venue,
        edition: event.edition, opens: event.opens, closes: event.closes,
      } : null;
    case "conclave":
      return {
        ...dated, kind: "conclave-announced", channel: "sect",
        edition: event.event.edition, opens: event.event.openAt, closes: event.event.closeAt,
      };
    case "tide":
      return event.phase === "announced" ? {
        ...dated, kind: "tide-announced", channel: "ruins",
        edition: event.edition, opens: event.opens, closes: event.closes,
      } : null;
    case "companion":
      return {
        ...dated, id: `${event.id}:${event.month}`, kind: "companion-milestone", channel: "personal",
        newsId: event.newsId, goldenAt: event.goldenAt,
      };
  }
}

function routeMessage(s: State, source: State, fact: WorldMessage): void {
  if (s.status !== "alive" || !validWorldMessage(s, fact)) return;
  const stored = s.worldDispatch?.messages ?? [];
  if (stored.some(message => message.fact.id === fact.id)) return;
  const recipients = messageRecipients(fact)
    .filter(recipient => canReceiveWorldMessage(source, recipient, fact));
  if (!recipients.length) return;

  const message = { fact: { ...fact }, recipients, knownAt: fact.occurredAt + 1 };
  const atCapacity = stored.filter(entry => entry.fact.kind === fact.kind).length === factsPerKind;
  const oldest = atCapacity ? stored.find(entry => entry.fact.kind === fact.kind) : undefined;
  if (oldest && compareMessages(message, oldest) <= 0) return;
  const messages = stored.filter(entry => entry !== oldest);
  messages.push(message);
  messages.sort(compareMessages);
  s.worldDispatch = { messages };
}

/** Routes a fact that already settled in its owning story domain. */
export function publishWorldMessage(s: State, fact: WorldMessage): void {
  routeMessage(s, s, fact);
}

/** Routes existing calendar facts over actual elapsed gameplay months. */
export function settleWorldDispatch(before: State, after: State, events?: readonly WorldTransition[]): void {
  if (before.life !== after.life || before.status !== "alive" || after.status !== "alive" ||
      after.month <= before.month) return;
  for (const event of events ?? settleWorldMonth(before, after)) {
    const message = fromTransition(event);
    if (message) routeMessage(after, before, message);
  }
}

/** Queries never disclose facts ahead of the recipient's delivery month. */
export function knownWorldMessages(s: State, recipient: WorldRecipient): readonly RoutedMessage[] {
  const messages = s.worldDispatch?.messages ?? [];
  return messages
    .filter(message => message.knownAt <= s.month && message.recipients.includes(recipient))
    .map(({ fact, knownAt }) => ({ fact, knownAt }));
}

export function validWorldDispatch(s: State): boolean {
  if (!Object.hasOwn(s, "worldDispatch")) return true;
  const messages = s.worldDispatch?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > factKinds * factsPerKind) return false;
  const ids = new Set<string>();
  const counts = new Map<WorldMessage["kind"], number>();
  for (const [index, message] of messages.entries()) {
    if (!message || !validWorldMessage(s, message.fact) || message.knownAt !== message.fact.occurredAt + 1 ||
        ids.has(message.fact.id) || (index > 0 && compareMessages(messages[index - 1]!, message) >= 0)) return false;
    const recipients = message.recipients;
    const allowed = messageRecipients(message.fact);
    if (!Array.isArray(recipients) || recipients.length === 0 || recipients.length > allowed.length ||
        new Set(recipients).size !== recipients.length ||
        recipients.some(recipient => !allowed.includes(recipient) || !subscribesTo(recipient, message.fact.channel))) return false;
    const count = (counts.get(message.fact.kind) ?? 0) + 1;
    if (count > factsPerKind) return false;
    counts.set(message.fact.kind, count);
    ids.add(message.fact.id);
  }
  return true;
}
