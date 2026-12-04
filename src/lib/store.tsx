import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode, Dispatch, SetStateAction } from 'react';
import type { Word } from '../data/types';
import { words as baseWords } from '../data/words';
import { grammar } from '../data/grammar';
import { localDay } from './learning';
import type { Review } from './learning';
export interface Attempt {id:string; questionId:string; correct:boolean; at:number; grammarId?:string; wordId?:string; lesson:number; source:'test'|'grammar'|'tone'; self?:boolean}
export interface ExamResult {id:string; title:string; at:number; score:number; total:number; correct:number; sections:Record<string,{correct:number;total:number}>; answers:{id:string;input:string;correct:boolean;self?:boolean}[]; timedOut:boolean; range:[number,number]}
export interface ChatMessage {role:'user'|'assistant'|'feedback';text:string;pinyin?:string;ru?:string}
export interface ChatState {nodeId:string|null;lastAt?:number;messages:ChatMessage[];completed:boolean;correct:number;attempts:number;selfChecks:number;unchecked?:{question:string;answer:string;sample:string;resolved?:boolean}[]}
export interface State {
 version:1; settings:{start:number;end:number;goal:number;examDate:string;theme:'light'|'dark';speed:number};
 reviews:Record<string,Review>;favorites:string[];customWords:Word[];attempts:Attempt[];exams:ExamResult[];
 activity:Record<string,number>;chats:Record<string,ChatState>;writing:Record<string,{completed:number;mistakes:number}>;
 lastPage:string;lastWordId:string|null;
}
export const STORAGE_KEY='boya-prep-v1';
export const freshState=():State=>({version:1,settings:{start:1,end:10,goal:20,examDate:'',theme:'light',speed:.75},reviews:{},favorites:[],customWords:[],attempts:[],exams:[],activity:{},chats:{},writing:{},lastPage:'dashboard',lastWordId:null});
function isRecord(x:unknown):x is Record<string,unknown>{return !!x&&typeof x==='object'&&!Array.isArray(x);}
export function validateBackup(value:unknown):State {
 if(!isRecord(value)||value.version!==1||!isRecord(value.settings))throw new Error('Неподдерживаемый формат резервной копии.');
 const s=value.settings; if(!Number.isInteger(s.start)||!Number.isInteger(s.end)||Number(s.start)<1||Number(s.end)>30||Number(s.start)>Number(s.end)||!Number.isInteger(s.goal)||Number(s.goal)<1||Number(s.goal)>200||!['light','dark'].includes(String(s.theme))||![.5,.75,1].includes(Number(s.speed))||typeof s.examDate!=='string'||(s.examDate!==''&&!/^\d{4}-\d{2}-\d{2}$/.test(s.examDate)))throw new Error('Некорректные настройки в копии.');
 for(const key of ['reviews','activity','chats','writing'])if(!isRecord(value[key]))throw new Error(`Некорректный раздел ${key}.`);
 for(const key of ['favorites','customWords','attempts','exams'])if(!Array.isArray(value[key]))throw new Error(`Некорректный раздел ${key}.`);
 if(s.examDate!==''&&(!Number.isFinite(new Date(s.examDate+'T00:00:00').getTime())||localDay(new Date(s.examDate+'T00:00:00'))!==s.examDate))throw new Error('Некорректная дата экзамена.');
 if(!(value.favorites as unknown[]).every(x=>typeof x==='string'))throw new Error('Некорректное избранное.');
 if(!(value.customWords as unknown[]).every(w=>isRecord(w)&&['id','hanzi','pinyin','ru','pos','example','examplePinyin','exampleRu','category'].every(k=>typeof w[k]==='string')&&Array.isArray(w.meanings)&&w.meanings.every(x=>typeof x==='string')&&Number.isInteger(w.studyLesson)&&Number(w.studyLesson)>=1&&Number(w.studyLesson)<=30))throw new Error('Некорректный пользовательский словарь.');
 if(!Object.values(value.reviews as object).every(r=>isRecord(r)&&['due','interval','ease','repetitions','lapses','seen','correct','last'].every(k=>typeof r[k]==='number'&&Number.isFinite(r[k])&&Number(r[k])>=0)))throw new Error('Некорректные повторения.');
 if(!Object.values(value.activity as object).every(x=>Number.isInteger(x)&&Number(x)>=0))throw new Error('Некорректная активность.');
 if(!(value.attempts as unknown[]).every(a=>isRecord(a)&&typeof a.id==='string'&&typeof a.questionId==='string'&&typeof a.correct==='boolean'&&typeof a.at==='number'&&typeof a.lesson==='number'))throw new Error('Некорректные попытки.');
 if(!(value.exams as unknown[]).every(e=>isRecord(e)&&typeof e.id==='string'&&typeof e.title==='string'&&typeof e.score==='number'&&typeof e.at==='number'&&typeof e.total==='number'&&Array.isArray(e.range)&&e.range.length===2&&e.range.every(x=>typeof x==='number')&&isRecord(e.sections)&&Object.values(e.sections).every(x=>isRecord(x)&&typeof x.correct==='number'&&typeof x.total==='number')&&Array.isArray(e.answers)&&e.answers.every(a=>isRecord(a)&&typeof a.id==='string'&&typeof a.input==='string'&&typeof a.correct==='boolean')))throw new Error('Некорректная история тестов.');
 if(!Object.values(value.chats as object).every(c=>isRecord(c)&&(typeof c.nodeId==='string'||c.nodeId===null)&&typeof c.completed==='boolean'&&['correct','attempts','selfChecks'].every(k=>typeof c[k]==='number')&&Array.isArray(c.messages)&&c.messages.every(m=>isRecord(m)&&['user','assistant','feedback'].includes(String(m.role))&&typeof m.text==='string')))throw new Error('Некорректная история диалогов.');
 if(!Object.values(value.chats as object).every(c=>isRecord(c)&&(c.unchecked===undefined||(Array.isArray(c.unchecked)&&c.unchecked.every(x=>isRecord(x)&&['question','answer','sample'].every(k=>typeof x[k]==='string')&&(x.resolved===undefined||typeof x.resolved==='boolean'))))))throw new Error('Некорректная самопроверка диалогов.');
 if(!Object.values(value.writing as object).every(w=>isRecord(w)&&typeof w.completed==='number'&&typeof w.mistakes==='number'))throw new Error('Некорректная история письма.');
 return {...freshState(),...value} as State;
}
function load():State{try{const raw=localStorage.getItem(STORAGE_KEY);return raw?validateBackup(JSON.parse(raw)):freshState();}catch{return freshState();}}
const Context=createContext<ReturnType<typeof useStoreValue>|null>(null);
function useStoreValue(){
 const [state,setState]=useState<State>(load);const [saveError,setSaveError]=useState('');
 useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));setSaveError('');}catch{setSaveError('Не удалось сохранить прогресс. Экспортируйте резервную копию в настройках.');}document.documentElement.dataset.theme=state.settings.theme;},[state]);
 const allWords=useMemo(()=>[...baseWords,...state.customWords],[state.customWords]);
 const inRange=(n:number)=>n>=state.settings.start&&n<=state.settings.end;
 const words=allWords.filter(w=>inRange(w.studyLesson));const topics=grammar.filter(g=>inRange(g.studyLesson));
 const learned=words.filter(w=>(state.reviews[w.id]?.repetitions??0)>=2).length;
 const due=words.filter(w=>state.reviews[w.id]&&state.reviews[w.id].due<=Date.now()).length;
 const attempted=state.attempts.filter(a=>inRange(a.lesson)&&!a.self);
 const grammarAttempts=attempted.filter(a=>a.grammarId);const latestGrammar=new Map<string,Attempt>();grammarAttempts.forEach(a=>latestGrammar.set(a.questionId,a));
 const grammarItems=[...latestGrammar.values()];const grammarScore=grammarItems.length?Math.round(grammarItems.filter(a=>a.correct).length/grammarItems.length*100):0;
 const matchingExams=state.exams.filter(e=>e.range[0]===state.settings.start&&e.range[1]===state.settings.end);const average=matchingExams.length?Math.round(matchingExams.reduce((n,e)=>n+e.score,0)/matchingExams.length):0;
 const vocabScore=words.length?learned/words.length*100:0;const grammarCoverage=topics.length?new Set(grammarItems.map(a=>a.grammarId)).size/topics.length:0;
 const readiness=Math.round(vocabScore*.4+grammarScore*grammarCoverage*.3+average*.3);
 const activity=(s:State,n=1)=>({...s.activity,[localDay()]:(s.activity[localDay()]??0)+n});
 function addAttempt(a:Omit<Attempt,'id'|'at'>){setState(s=>({...s,attempts:[...s.attempts,{...a,id:crypto.randomUUID(),at:Date.now()}].slice(-10000),activity:activity(s)}));}
 return {state,setState,saveError,allWords,words,topics,inRange,learned,due,grammarScore,average,readiness,activity,addAttempt};
}
export function StoreProvider({children}:{children:ReactNode}){const value=useStoreValue();return <Context.Provider value={value}>{children}</Context.Provider>;}
export function useStore(){const value=useContext(Context);if(!value)throw new Error('Store missing');return value;}
export type SetState=Dispatch<SetStateAction<State>>;
