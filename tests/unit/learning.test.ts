import { describe,it,expect } from 'vitest';
import { reviewCard,matchesAnswer,normalizePinyin,searchKey,shuffle,selectExam,wordAnswers } from '../../src/lib/learning';
import { importWords,parseCSV } from '../../src/lib/import';
import { questions } from '../../src/data/questions';
import { words } from '../../src/data/words';
import { validateBackup,freshState } from '../../src/lib/store';
describe('SM-2 and failed retrieval',()=>{
 it('schedules failed retrieval in one minute and resets repetitions',()=>{const first=reviewCard(undefined,2,0);const failed=reviewCard(first,0,100);expect(failed.due).toBe(60100);expect(failed.repetitions).toBe(0);expect(failed.lapses).toBe(1);expect(failed.correct).toBe(1);});
 it('grows successful intervals 1, 6, then more days',()=>{const a=reviewCard(undefined,2,0),b=reviewCard(a,2,a.due),c=reviewCard(b,3,b.due);expect(a.interval).toBe(1);expect(b.interval).toBe(6);expect(c.interval).toBeGreaterThan(6);expect(c.seen).toBe(3);});
 it('keeps ease above the minimum across repeated lapses',()=>{let r=reviewCard(undefined,0,0);for(let i=0;i<100;i++)r=reviewCard(r,0,i);expect(r.ease).toBeGreaterThanOrEqual(1.3);expect(r.lapses).toBe(101);});
 it('hard answers grow slower than easy answers',()=>{const a=reviewCard(reviewCard(undefined,2,0),2,100);expect(reviewCard(a,1,200).interval).toBeLessThan(reviewCard(a,3,200).interval);});
});
describe('answer and search normalization',()=>{
 it.each([['nǐ hǎo','ni3 hao3'],['rènshi','ren4shi5'],['xuéxí','xue2xi2'],['lǜ','lv4'],['nǚ','nu:3'],["nǚ'ér",'nv3 er2'],['hǎo','hao3'],['shēng','sheng1'],['shíjiān','shi2jian1'],['duì','dui4'],['ma','ma0']])('accepts %s as %s',(a,b)=>expect(normalizePinyin(a)).toBe(normalizePinyin(b)));
 it('does not collapse different tones',()=>expect(matchesAnswer('ma2',['mǎ'],true)).toBe(false));
 it('accepts punctuation and case variants',()=>expect(matchesAnswer(' 我 是学生! ',['我是学生。'])).toBe(true));
 it('does not accept empty text',()=>expect(matchesAnswer(' ',[''])).toBe(false));
 it('search ignores tone marks and numeric tone suffixes',()=>expect(searchKey('ren4 shi5')).toBe(searchKey('rènshi')));
 it('accepts declared Russian synonyms only',()=>{const w=words.find(w=>w.hanzi==='再见')!;expect(matchesAnswer('Пока!',wordAnswers(w))).toBe(true);expect(matchesAnswer('кошка',wordAnswers(w))).toBe(false);});
});
describe('safe imports',()=>{
 it('parses quoted fields and line breaks',()=>{const rows=parseCSV('hanzi,pinyin,ru\r\n你好,nǐ hǎo,"привет, здравствуй"\r\n书,shū,"книга\nучебник"');expect(rows[0].ru).toBe('привет, здравствуй');expect(rows[1].ru).toBe('книга\nучебник');});
 it('supports semicolon separator and BOM',()=>expect(parseCSV('\ufeffhanzi;pinyin;ru\n书;shū;книга')[0].hanzi).toBe('书'));
 it('rejects incomplete files without partial import',()=>expect(()=>importWords('[{"hanzi":"测试","pinyin":"cèshì","ru":"тест"},{}]',true,[])).toThrow());
 it('rejects malformed CSV quotes',()=>expect(()=>parseCSV('hanzi,pinyin,ru\n书,shū,"книга')).toThrow());
 it('deduplicates against existing and within import',()=>{const input=JSON.stringify([{hanzi:'新词',pinyin:'xīncí',ru:'новое слово'},{hanzi:'新词',pinyin:'xīncí',ru:'новое слово'}]);const out=importWords(input,true,words);expect(out.words).toHaveLength(1);expect(out.skipped).toBe(1);expect(out.words[0].source).toBe('user');});
 it('validates user lesson range',()=>expect(()=>importWords('[{"hanzi":"新词","pinyin":"xīncí","ru":"слово","studyLesson":99}]',true,[])).toThrow());
});
describe('exam composition and integrity',()=>{
 it('has every required question type and over 300 questions',()=>{expect(questions.length).toBeGreaterThanOrEqual(300);expect(new Set(questions.map(q=>q.type)).size).toBe(13);});
 it('five reproducible distinct variants cover seven sections',()=>{const variants=[1,2,3,4,5].map(v=>selectExam(questions,v));expect(new Set(variants.map(v=>v.map(q=>q.id).sort().join())).size).toBe(5);variants.forEach(v=>{expect(new Set(v.map(q=>q.section)).size).toBe(7);expect(new Set(v.map(q=>q.id)).size).toBe(v.length);});expect(selectExam(questions,3)).toEqual(selectExam(questions,3));});
 it('selection never escapes the study range',()=>{const scoped=questions.filter(q=>q.studyLesson>=1&&q.studyLesson<=10);expect(selectExam(scoped,1).every(q=>q.studyLesson<=10)).toBe(true);});
 it('shuffle preserves source and all entries',()=>{const a=[1,2,3,4,5];const result=shuffle(a,123);expect(a).toEqual([1,2,3,4,5]);expect(result.sort()).toEqual(a);});
});
describe('backup validation',()=>{
 it('accepts complete current backups',()=>expect(validateBackup(freshState()).version).toBe(1));
 it('rejects inverted lesson ranges',()=>{const s=freshState();s.settings.start=20;expect(()=>validateBackup(s)).toThrow();});
 it('rejects malformed attempts',()=>{const s=freshState() as unknown as Record<string,unknown>;s.attempts=[{}];expect(()=>validateBackup(s)).toThrow();});
 it('rejects malformed custom word data',()=>{const s=freshState() as unknown as Record<string,unknown>;s.customWords=[{hanzi:'猫'}];expect(()=>validateBackup(s)).toThrow();});
 it('rejects invalid review numeric fields',()=>{const s=freshState() as unknown as Record<string,unknown>;s.reviews={w1:{due:'tomorrow'}};expect(()=>validateBackup(s)).toThrow();});
});
describe('pinyin syllable-boundary regressions',()=>{
 it.each([['Hánguó','han2 guo2'],['dàngāo','dan4 gao1'],['kèrén','ke4 ren2'],['fànguǎn','fan4 guan3'],['xīnán','xi1 nan2']])('normalizes %s without moving final consonants',(a,b)=>expect(normalizePinyin(a)).toBe(normalizePinyin(b)));
});
