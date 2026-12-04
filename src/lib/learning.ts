import type { Word, Question } from '../data/types';
export interface Review { due: number; interval: number; ease: number; repetitions: number; lapses: number; seen: number; correct: number; last: number }
export function reviewCard(previous: Review | undefined, grade: number, now = Date.now()): Review {
 const old = previous ?? {due:now,interval:0,ease:2.5,repetitions:0,lapses:0,seen:0,correct:0,last:0};
 const q = [0,3,4,5][grade] ?? 0;
 const ease = Math.max(1.3,old.ease + 0.1-(5-q)*(0.08+(5-q)*0.02));
 const repetitions = q<3 ? 0 : old.repetitions+1;
 const interval = q<3 ? 0 : repetitions===1 ? 1 : repetitions===2 ? 6 : Math.round(old.interval*ease*(grade===1?0.8:1));
 return {due:now+(q<3?60000:interval*86400000),interval,ease,repetitions,lapses:old.lapses+(q<3?1:0),seen:old.seen+1,correct:old.correct+(q>=3?1:0),last:now};
}
export function normalize(text:string):string {return text.toLowerCase().normalize('NFC').replace(/ё/g,'е').replace(/[\s\p{P}\p{S}]/gu,'');}
const accents:Record<string,string>={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù',ü:'ǖǘǚǜ'};
// Numeric tone notation is converted to marks before removing boundaries.
// This avoids guessing syllable boundaries in forms such as Hánguó / Hán guó.
export function normalizePinyin(text:string):string {
 const value=text.toLowerCase().normalize('NFC').replace(/u:|v/g,'ü');
 return value.replace(/([a-zü]+)([0-5])/g,(_,syllable:string,digit:string)=>{
  const tone=Number(digit);if(tone===0||tone===5)return syllable;
  const pos=syllable.includes('a')?syllable.indexOf('a'):syllable.includes('e')?syllable.indexOf('e'):syllable.includes('ou')?syllable.indexOf('o'):Math.max(...['i','o','u','ü'].map(v=>syllable.lastIndexOf(v)));
  return pos<0?syllable:syllable.slice(0,pos)+accents[syllable[pos]][tone-1]+syllable.slice(pos+1);
 }).replace(/[^a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/g,'');
}
export function searchKey(text:string):string {return text.toLowerCase().replace(/u:/g,'v').replace(/[üǖǘǚǜ]/g,'v').normalize('NFD').replace(/[\u0300-\u036f1-5\s'’]/g,'').replace(/ё/g,'е');}
export function matchesAnswer(input:string,answers:string[],pinyin=false):boolean {const fn=pinyin?normalizePinyin:normalize;return !!input.trim() && answers.some(a=>fn(a)===fn(input));}
export function wordAnswers(w:Word):string[]{return [w.ru,...w.meanings,...w.ru.split(/[,;]/)].map(s=>s.trim()).filter(Boolean);}
export function localDay(date=new Date()):string {return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
export function shuffle<T>(items:T[],seed?:number):T[]{const a=[...items];let s=seed??Math.floor(Math.random()*2147483647);const rand=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function selectExam(bank:Question[],variant:number,size=35):Question[]{
 const sections=['Лексика','Грамматика','Чтение','Аудирование','Предложения','Письмо','Устная часть'];
 return sections.flatMap((section,i)=>shuffle(bank.filter(q=>q.section===section),variant*127+i+1).slice(0,Math.floor(size/7)));
}
export function download(name:string,text:string,type='application/json'){const a=document.createElement('a');const url=URL.createObjectURL(new Blob([text],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
