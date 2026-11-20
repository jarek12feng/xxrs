import type { State } from "../world";

export const noteLimit = 100;
export interface PersonalNote {
  text: string;
  place: string;
  month: number;
}
export type PersonalNoteCommand = { type: "personalNote"; id: string; text: string; place: string };

function singleLine(value: unknown, limit: number): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= limit &&
    value.trim() === value && !/[\u0000-\u001f\u007f\u2028\u2029]/u.test(value);
}

export function validPersonalNote(note: unknown, month: number) {
  if (!note || typeof note !== "object") return false;
  const n = note as Partial<PersonalNote>;
  return singleLine(n.text, noteLimit) && singleLine(n.place, 80) &&
    typeof n.month === "number" && Number.isSafeInteger(n.month) && n.month >= 0 && n.month <= month;
}

export function writePersonalNote(state: State, command: PersonalNoteCommand): State {
  if (!command.id || state.seen.includes(command.id) || state.status !== "alive" || typeof command.text !== "string") return state;
  const text = command.text.trim();
  if (text === (state.personalNote?.text ?? "")) return state;
  const note = { text, place: command.place, month: state.month };
  if (text && !validPersonalNote(note, state.month)) return state;
  const next = { ...state, seen: [...state.seen, command.id].slice(-512) };
  if (text) next.personalNote = note;
  else delete next.personalNote;
  return next;
}
