import type { ReactNode } from 'react';
export const locales=['ru','en','zh','ko','vi','th','es'] as const;
export type Locale=typeof locales[number];
export const localeNames:Record<Locale,string>={ru:'Русский',en:'English',zh:'中文',ko:'한국어',vi:'Tiếng Việt',th:'ไทย',es:'Español'};
export const languageTags:Record<Locale,string>={ru:'ru',en:'en',zh:'zh-CN',ko:'ko',vi:'vi',th:'th',es:'es'};
type Catalog=Record<string,string>;
const modules=import.meta.glob< {default:Catalog}>(['./{content,generated-ui,ui}/*.json','!./generated-ui/en.json','!./content/source.json']);
const loaded=new Map<Locale,Catalog>([['ru',{}]]);
let active:Locale='ru';
let patterns:{expression:RegExp;target:string}[]=[];
type Trie={next:Map<string,Trie>;value?:string};
let trie:Trie={next:new Map()};
const escape=(x:string)=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function getLocale(){return active;}
export function isLocale(value:unknown):value is Locale{return locales.includes(value as Locale);}
export async function prepareLocale(locale:Locale){if(!loaded.has(locale)){let catalog:Catalog={};for(const folder of ['content','generated-ui','ui']){const loader=modules[`./${folder}/${locale}.json`];if(loader)catalog={...catalog,...(await loader()).default};}loaded.set(locale,catalog);}}
export async function loadLocale(locale:Locale){
 await prepareLocale(locale);
 active=locale;patterns=[];trie={next:new Map()};
 for(const [source,target] of Object.entries(loaded.get(locale)!)){
  if(/\{\d+\}/.test(source)){const parts=source.split(/\{\d+\}/g);if(parts.some(x=>/[а-яё]/i.test(x)))patterns.push({expression:new RegExp('^'+parts.map(escape).join('(.*?)')+'$','su'),target});continue;}
  if(!/[а-яё]/i.test(source))continue;
  for(const key of new Set([source,source.toLowerCase()])){let node=trie;for(const char of key){if(!node.next.has(char))node.next.set(char,{next:new Map()});node=node.next.get(char)!;}node.value=target;}
 }
 patterns.sort((a,b)=>b.expression.source.length-a.expression.source.length);
}
function substitute(text:string){let result='';for(let i=0;i<text.length;){let node=trie,last='',end=i;for(let j=i;j<text.length;j++){const next=node.next.get(text[j]);if(!next)break;node=next;if(node.value!==undefined&&!/[а-яё]/i.test(text[i-1]||'')&&!/[а-яё]/i.test(text[j+1]||'')){last=node.value;end=j+1;}}if(last){result+=last;i=end;}else result+=text[i++];}return result;}
export function t(text:string,depth=0):string {
 if(active==='ru'||!text||depth>3)return text;
 const catalog=loaded.get(active)||{};if(catalog[text])return catalog[text];
 const trim=text.trim();if(catalog[trim])return text.replace(trim,catalog[trim]);
 for(const pattern of patterns){const match=trim.match(pattern.expression);if(match)return text.replace(trim,pattern.target.replace(/\{(\d+)\}/g,(_,n)=>t(match[Number(n)+1]||'',depth+1)));}
 return substitute(text);
}
export function translateNode(value:unknown):ReactNode {if(typeof value==='string')return t(value);if(Array.isArray(value))return value.map(translateNode);return value as ReactNode;}
export function answerVariants(answers:string[]){return [...new Set(answers.flatMap(answer=>[answer,...[...loaded.values()].flatMap(catalog=>{const translated=catalog[answer];return translated?[translated,...translated.split(/[,;、，]/).map(x=>x.trim()),translated.replace(/^to /,'')]:[];}),t(answer)]))];}
export function initialLocale():Locale{try{const saved=localStorage.getItem('hanzisprint-locale');if(isLocale(saved))return saved;if(localStorage.getItem('boya-prep-v1'))return 'ru';}catch{/* Storage can be disabled. */}const lang=navigator.language.split('-')[0];return isLocale(lang)?lang:'en';}
