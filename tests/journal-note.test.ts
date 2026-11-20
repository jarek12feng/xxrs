import { expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { createCultivator } from "../tools/cultivator-fixture";
import { SAVE_VERSION } from "../src/save-version";

const start = () => createCultivator("行云", "wood", 718);
const write = { type:"personalNote", id:"note", place:"听松试剑榜 · 筑基组", text:"下次看看她的后脚。" } as const;

it("手记随本人生涯留存，可改写或划去，重复提交只生效一次", () => {
  const initial = start();
  const noted = dispatch(initial, write);
  expect(noted).toEqual({...initial, seen:[...initial.seen,write.id], personalNote:{place:write.place, month:initial.month, text:write.text}});
  expect(dispatch(noted,{...write,text:"重复提交"})).toBe(noted);
  const later = dispatch(noted,{type:"advance", activity:"work", months:1, id:"rest"});
  expect(later.month).toBeGreaterThan(noted.month);
  expect(later.personalNote).toEqual(noted.personalNote);
  const loaded = migrateSave(JSON.parse(JSON.stringify(later)));
  const edited = dispatch(loaded,{...write,id:"edit",text:"去看看药泽。",place:"晴川药庄"});
  expect(edited.personalNote).toEqual({month:later.month, place:"晴川药庄", text:"去看看药泽。"});
  expect(dispatch(edited,{...write,id:"erase",text:""}).personalNote).toBeUndefined();
  const next = dispatch({...noted,status:"dead"},{id:"new",type:"next",path:"wood",inheritance:"none"});
  expect(next.status).toBe("alive");
  expect(next.personalNote).toBeUndefined();
});

it("旧档默认空白，只认可合法的本月或往月手记", () => {
  const old = {...start(),version:83};
  expect(migrateSave(old)).toMatchObject({version:SAVE_VERSION});
  expect(migrateSave(old).personalNote).toBeUndefined();
  const note = {text:"想回药泽",place:"山居",month:0};
  expect(()=>migrateSave({...old,personalNote:note})).toThrow();
  for (const invalid of [{...note,month:old.month+1},{...note,text:"一".repeat(101)},{...note,place:""},{...note,text:"多\n行"}])
    expect(validState({...start(),personalNote:invalid})).toBe(false);
  const initial = start();
  expect(dispatch(initial,{...write,text:"一".repeat(101)})).toBe(initial);
});
