import { words } from './words';
import { grammar } from './grammar';
import { extraQuestions } from './extraQuestions';
import type { Question } from './types';
import { shuffle, wordAnswers } from '../lib/learning';
const generated:Question[]=[];
for(const [i,w] of words.entries()){
 const translations=shuffle([...new Set(words.filter(v=>v.ru!==w.ru&&!v.meanings.some(m=>wordAnswers(w).includes(m))).map(v=>v.ru))],i+9).slice(0,3);
 const pinyins=shuffle([...new Set(words.filter(v=>v.pinyin!==w.pinyin).map(v=>v.pinyin))],i+31).slice(0,3);
 const audioTranslations=shuffle([...new Set(words.filter(v=>v.exampleRu!==w.exampleRu&&v.example!==w.example).map(v=>v.exampleRu))],i+57).slice(0,3);
 generated.push({id:`vocab-${w.id}`,type:'vocabulary',section:'Лексика',studyLesson:w.studyLesson,prompt:`Что означает «${w.hanzi}»?`,options:shuffle([w.ru,...translations],i+3),answers:wordAnswers(w),explanation:`${w.hanzi} (${w.pinyin}) — ${w.ru}. ${w.example} — ${w.exampleRu}`,wordId:w.id});
 generated.push({id:`pinyin-${w.id}`,type:'pinyin',section:'Лексика',studyLesson:w.studyLesson,prompt:`Выберите pinyin слова «${w.hanzi}» в значении «${w.ru}».`,options:shuffle([w.pinyin,...pinyins],i+5),answers:[w.pinyin],explanation:`${w.hanzi} читается ${w.pinyin}: ${w.ru}.`,wordId:w.id});
 generated.push({id:`audio-${w.id}`,type:'listening',section:'Аудирование',studyLesson:w.studyLesson,prompt:'Послушайте предложение и выберите его перевод.',audio:w.example,options:shuffle([w.exampleRu,...audioTranslations],i+7),answers:[w.exampleRu],explanation:`${w.example} (${w.examplePinyin}) — ${w.exampleRu}`,wordId:w.id});
 if(w.example.includes(w.hanzi))generated.push({id:`gap-${w.id}`,type:'gap',section:'Грамматика',studyLesson:w.studyLesson,prompt:`Вставьте китайское слово со значением «${w.ru}»: ${w.example.replace(w.hanzi,'____')}`,answers:[w.hanzi],explanation:`${w.example} — ${w.exampleRu}`,wordId:w.id});
 if(w.hanzi.length===1){const marks=['āēīōūǖ','áéíóúǘ','ǎěǐǒǔǚ','àèìòùǜ'];const tone=marks.findIndex(m=>[...w.pinyin].some(c=>m.includes(c)))+1||5;const answer=tone===5?'Нейтральный':`${tone}-й тон`;generated.push({id:`tone-${w.id}`,type:'tones',section:'Лексика',studyLesson:w.studyLesson,prompt:`Какой тон в слоге «${w.pinyin}» (${w.hanzi})?`,options:shuffle([answer,...shuffle(['1-й тон','2-й тон','3-й тон','4-й тон','Нейтральный'].filter(t=>t!==answer),i+2).slice(0,3)],i+13),answers:[answer],explanation:`${w.pinyin}: ${answer.toLowerCase()}.`,wordId:w.id});}
}
for(const g of grammar)g.exercises.forEach((e,i)=>generated.push({id:`grammar-${g.id}-${i}`,type:'grammar',section:'Грамматика',studyLesson:g.studyLesson,prompt:e.prompt,options:e.options,answers:[e.answer],explanation:e.explanation,grammarId:g.id}));
export const questions:Question[]=[...generated,...extraQuestions];
export const questionTypeNames:Record<string,string>={vocabulary:'Значение слова',pinyin:'Pinyin',tones:'Тоны',gap:'Пропуск',grammar:'Грамматика',order:'Порядок слов',correction:'Исправление ошибок','ru-zh':'Перевод на китайский','zh-ru':'Перевод на русский',reading:'Чтение',listening:'Аудирование',dialogue:'Продолжение диалога',oral:'Устный ответ'};
