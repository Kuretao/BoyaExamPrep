import { words } from '../src/data/words';
import { grammar } from '../src/data/grammar';
import { dialogues,characters } from '../src/data/dialogues';
import { questions } from '../src/data/questions';
import { selectExam,normalize,normalizePinyin } from '../src/lib/learning';
import { pinyin } from 'pinyin-pro';
import { existsSync,writeFileSync } from 'node:fs';
const errors:string[]=[];const warnings:string[]=[];
const assert=(condition:unknown,message:string)=>{if(!condition)errors.push(message);};
const unique=(list:string[],name:string)=>assert(new Set(list).size===list.length,`${name}: duplicate identifiers/entries`);
unique(words.map(w=>w.id),'word IDs');unique(words.map(w=>w.hanzi),'hanzi');unique(grammar.map(g=>g.id),'grammar IDs');unique(dialogues.map(d=>d.id),'dialogue IDs');unique(questions.map(q=>q.id),'question IDs');
assert(words.length>=360,'At least 360 words');assert(grammar.length>=30,'At least 30 grammar topics');assert(questions.length>=300,'At least 300 questions');
for(let i=1;i<=30;i++)assert(words.some(w=>w.studyLesson===i),`Missing study unit ${i}`);
for(const w of words){assert(w.hanzi&&w.pinyin&&w.ru&&w.pos&&w.example&&w.examplePinyin&&w.exampleRu,`${w.id}: missing field`);assert(w.source==='original-thematic'&&w.lesson===null,`${w.id}: unsupported textbook alignment`);assert(w.studyLesson>=1&&w.studyLesson<=30,`${w.id}: range`);assert(!/[0-9]/.test(w.pinyin),`${w.id}: tone marks required`);assert(w.example.includes(w.hanzi),`${w.id}: example does not include word ${w.hanzi}`);for(const char of w.hanzi)assert(existsSync(`public/hanzi/${char}.json`),`${w.id}: missing offline strokes ${char}`);
 const auto=pinyin(w.hanzi);if(normalizePinyin(auto)!==normalizePinyin(w.pinyin))warnings.push(`${w.hanzi}: authored ${w.pinyin} / machine ${auto}`);
}
for(const g of grammar){assert(g.examples.length>=1&&g.exercises.length>=3,`${g.id}: incomplete teaching unit`);assert(g.lesson===null,`${g.id}: official alignment not confirmed`);for(const e of g.exercises){unique(e.options,`${g.id} options`);assert(e.options.filter(o=>o===e.answer).length===1,`${g.id}: answer missing/ambiguous`);assert(e.explanation,`${g.id}: no explanation`);}}
for(const id of ['xiaoyu','xiaoming','teacher','driver'])assert(dialogues.filter(d=>d.characterId===id).length>=10,`${id}: less than 10 scenarios`);
for(const c of characters)assert(dialogues.some(d=>d.characterId===c.id),`${c.id}: no scenarios`);
let minPath=99;
for(const d of dialogues){assert(d.nodes.length>=8&&d.nodes.length<=15,`${d.id}: 8-15 nodes required`);const ids=d.nodes.map(n=>n.id);unique(ids,`${d.id} nodes`);const visited=new Set<string>();let paths:number[]=[];const walk=(id:string|null,path:string[])=>{if(id===null){paths.push(path.length);return;}assert(!path.includes(id),`${d.id}: unintended cycle`);if(path.includes(id))return;const n=d.nodes.find(n=>n.id===id);assert(n,`${d.id}: invalid target ${id}`);if(!n)return;visited.add(id);const nexts=new Set([n.next,...n.choices.map(c=>c.next)]);nexts.forEach(next=>walk(next,[...path,id]));};walk(ids[0],[]);assert(visited.size===ids.length,`${d.id}: unreachable node`);assert(d.nodes.some(n=>new Set(n.choices.map(c=>c.next)).size>1),`${d.id}: no branch`);assert(Math.min(...paths)>=8,`${d.id}: path too short`);minPath=Math.min(minPath,...paths);for(const n of d.nodes)assert(n.zh&&n.pinyin&&n.ru&&n.answers.length&&n.choices.every(c=>c.text),`${d.id}/${n.id}: missing dialogue content`);}
for(const q of questions){assert(q.answers.length&&q.explanation,`${q.id}: incomplete`);if(q.options){unique(q.options,`${q.id} options`);assert(q.options.filter(o=>q.answers.some(a=>normalize(a)===normalize(o))).length===1,`${q.id}: multiple/no correct option`);}if(q.type==='listening')assert(q.audio,`${q.id}: missing audio`);if(q.type==='reading')assert(q.passage,`${q.id}: missing passage`);if(q.type==='order')assert(q.tokens&&q.tokens.length>1,`${q.id}: missing tokens`);}
const variants=Array.from({length:5},(_,i)=>selectExam(questions,i+1));unique(variants.map(v=>v.map(q=>q.id).sort().join(',')),'exam sets');variants.forEach((v,i)=>assert(new Set(v.map(q=>q.section)).size===7,`exam ${i+1}: missing section`));
const report={checkedAt:new Date().toISOString(),words:words.length,grammar:grammar.length,dialogues:dialogues.length,dialogueNodes:dialogues.reduce((n,d)=>n+d.nodes.length,0),minDialoguePath:minPath,questions:questions.length,types:Object.fromEntries([...new Set(questions.map(q=>q.type))].map(t=>[t,questions.filter(q=>q.type===t).length])),examVariants:5,errors,warnings,limitations:'Machine checks do not establish linguistic correctness or textbook lesson alignment. Pinyin differences need contextual review; dictionary forms and surface tone sandhi may differ.'};
writeFileSync('docs/content-validation.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,warnings:warnings.slice(0,70)},null,2));if(errors.length)process.exitCode=1;
