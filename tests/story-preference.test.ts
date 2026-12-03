import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from 'vitest';

import { advanceStoryPreference, readFerryPlace, readStoryPreference, writeFerryPlace, writeStoryPreference } from '../src/scene2d/story-preference';
it('restores a view only for the matching saved snapshot, without mutating progress', () => {
 const s=createGame('行旅','wood',42);s.adventure.step='done';
 let raw:string|null=null;const storage={getItem:()=>raw,setItem:(_:string,v:string)=>{raw=v}};
 const before=structuredClone(s);
 writeStoryPreference(s,'qi',storage);
 expect(readStoryPreference(structuredClone(s),storage)).toBe('qi');
 expect(s).toEqual(before);
 expect(readStoryPreference({...s,month:s.month+1},storage)).toBe('');
 expect(readStoryPreference({...s,name:'另一人'},storage)).toBe('');
 raw='{bad';expect(readStoryPreference(s,storage)).toBe('');
});
it('blocked preference storage cannot block play',()=>{
 const s=createGame('行旅','wood',42);const storage={getItem:()=>{throw Error('blocked')},setItem:()=>{throw Error('blocked')}};
 expect(readStoryPreference(s,storage)).toBe('');
 expect(()=>writeStoryPreference(s,'opening',storage)).not.toThrow();
});
it('keeps the journey through saved cave actions without accepting another loaded snapshot', () => {
 const s=createGame('行旅','wood',42);s.realm=1;s.adventure.step='done';
 let raw:string|null=null;const storage={getItem:()=>raw,setItem:(_:string,v:string)=>{raw=v}};
 writeStoryPreference(s,'road',storage);
 const after={...s,month:s.month+3,seed:s.seed+1};
 advanceStoryPreference(s,after,storage);
 expect(readStoryPreference(after,storage)).toBe('road');
 expect(readStoryPreference(s,storage)).toBe('');
 const unrelated={...after,name:'另一人'};
 advanceStoryPreference(unrelated,{...unrelated,month:999},storage);
 expect(readStoryPreference(after,storage)).toBe('road');
 const golden={...after,realm:2 as const};
 advanceStoryPreference(after,golden,storage);
 expect(readStoryPreference(golden,storage)).toBe('');
});


it('binds the ferry room to an exact snapshot and advances it only through the same visit phase', () => {
 const s = createGame('无名渡', 'wood', 42);
 s.realm = 1;
 s.adventure.step = 'done';
 s.foundationJourney.location = 'ferry';
 s.foundationJourney.ferry = 2;
 const values = new Map<string, string>();
 const storage = {getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value)};
 const before = structuredClone(s);
 writeStoryPreference(s, 'foundation', storage);
 writeFerryPlace(s, 'shore', storage);
 const inquiry = {...s, seen: [...s.seen, '问讣帖']};
 expect(readFerryPlace(inquiry, storage)).toBeUndefined();
 advanceStoryPreference(s, inquiry, storage);
 expect(readFerryPlace(inquiry, storage)).toBe('shore');
 expect(readStoryPreference(inquiry, storage)).toBe('foundation');
 expect(readFerryPlace(s, storage)).toBeUndefined();
 expect(s).toEqual(before);

 writeFerryPlace(inquiry, 'well', storage);
 const leaving = {...inquiry, month: inquiry.month + 1, foundationJourney: {...inquiry.foundationJourney, ferry: 3 as const}};
 advanceStoryPreference(inquiry, leaving, storage);
 expect(readFerryPlace(leaving, storage)).toBeUndefined();
});
