// Old rift receipts are immutable save history. Only update their display.
export function journalText(text: string) {
  return text.replace(/稀有灵器「(照骨灯|含霜古鉴|裂金铃)」/g, "灵器「$1」");
}
