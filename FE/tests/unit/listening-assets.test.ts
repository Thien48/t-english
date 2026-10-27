import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { listeningLessons } from "@/features/listening/catalog";
import { gapFillExercises } from "@/features/listening/gap-fill";
import { dictationSentences } from "@/features/listening/dictation";
interface Source { id: string; reader: string; source_url: string; source_sha256: string; sha256: string; sample_rate: number; duration: number; trim_seconds: [number,number] }
it("ships one correctly hashed, decoded-duration human recording for every lesson and no orphaned content",()=>{
 const sources=JSON.parse(readFileSync(resolve('public/audio/listening/sources.json'),'utf8')) as Source[];
 const ids=listeningLessons.map(l=>l.id).sort();expect(ids).toEqual(expect.arrayContaining(["goose-golden-eggs","horse-groom"]));expect(new Set(ids).size).toBe(ids.length);expect(sources.map(s=>s.id).sort()).toEqual(ids);expect(Object.keys(gapFillExercises).sort()).toEqual(ids);expect(Object.keys(dictationSentences).sort()).toEqual(ids);
 for(const lesson of listeningLessons){
  const source=sources.find(s=>s.id===lesson.id)!;const bytes=readFileSync(resolve('public',lesson.audio.src.slice(1)));
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(source.sha256);
  expect(bytes.subarray(0,4).toString()).toBe('RIFF');expect(bytes.subarray(8,12).toString()).toBe('WAVE');expect(bytes.subarray(36,40).toString()).toBe('data');
  const channels=bytes.readUInt16LE(22),rate=bytes.readUInt32LE(24),bits=bytes.readUInt16LE(34),size=bytes.readUInt32LE(40);
  expect(size/(rate*channels*bits/8)).toBeCloseTo(lesson.audio.duration,5);expect(source.duration).toBe(lesson.audio.duration);expect(rate).toBe(source.sample_rate);expect(source.reader).toBe(lesson.audio.reader);expect(source.source_sha256).toMatch(/^[a-f0-9]{64}$/);expect(new URL(source.source_url).hostname).toBe('archive.org');expect(source.trim_seconds[1]-source.trim_seconds[0]).toBeCloseTo(source.duration,5);
 }
});
