import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const json=path=>JSON.parse(readFileSync(path,'utf8'));
const content=json('src/i18n/content/source.json');
const ui=json('src/i18n/ui-source.json');
const failures=[];
const check=(ok,message)=>{if(!ok)failures.push(message);};
const tokens=text=>[...text.matchAll(/\{\d+\}/g)].map(x=>x[0]).sort().join('|');
for(const lang of ['en','zh','ko','vi','th','es']){
 const learning=json(`src/i18n/content/${lang}.json`);
 const overrides=json(`src/i18n/ui/${lang}.json`);
 const display=overrides;
 for(const extra of ['Язык','Перевод на русский','Перевод на китайский','дн.'])check(typeof overrides[extra]==='string'&&!/[а-яё]/i.test(overrides[extra]),`${lang}: missing auxiliary interface label ${extra}`);
 for(const [keys,catalog,kind] of [[content,learning,'learning'],[ui,display,'interface']]){
  for(const key of keys){const value=catalog[key];
   if(typeof value!=='string'||!value.trim()){failures.push(`${lang}/${kind}: missing ${key}`);continue;}
   check(tokens(key)===tokens(value),`${lang}/${kind}: changed placeholder: ${key}`);
   check(!/[а-яё]/i.test(value),`${lang}/${kind}: unexpected Cyrillic: ${key} => ${value}`);
   check(!/[▁\uE000-\uF8FF]|__HS[A-Z0-9_]*__|ZXQ\d+/.test(value),`${lang}/${kind}: model/protection artifact: ${key}`);
   for(const chunk of key.match(/[\p{Script=Han}]+/gu)||[])check(value.includes(chunk),`${lang}/${kind}: missing Chinese ${chunk}: ${key}`);
  }
 }
 console.log(`${lang}: ${content.length} learning keys, ${ui.length} interface keys checked`);
}
const reviewed=json('scripts/i18n-content-overrides.json');
for(const path of ['src/i18n/review-corrections.json','src/i18n/review-extra-corrections.json'])if(existsSync(path))for(const [lang,values] of Object.entries(json(path)))reviewed[lang]={...reviewed[lang],...values};
for(const [lang,paths] of Object.entries({es:['src/i18n/review-grammar-es.json'],ko:['src/i18n/review-vocabulary-ko.json'],vi:['src/i18n/review-vocabulary-vi.json'],th:['scripts/i18n-content-glosses.th.json','scripts/i18n-content-grammar.th.json']}))for(const path of paths)reviewed[lang]={...reviewed[lang],...json(path)};
for(const [lang,corrections] of Object.entries(reviewed)){const actual=json(`src/i18n/content/${lang}.json`);for(const [key,value] of Object.entries(corrections))if(content.includes(key))check(actual[key]===value,`${lang}: unapplied final reviewed correction: ${key}`);}
const site=json('marketing/site-content.json');
check(Object.keys(site.landing).length===7,'Expected 7 localized landing pages');
check(site.topics.length===7,'Expected 7 original learning guides');
check(new Set(site.topics.map(t=>t.slug)).size===7,'Duplicate SEO slug');
for(const topic of site.topics){check(topic.sections.length>=3,`Insufficient guide content: ${topic.slug}`);check(topic.sections.every(s=>s.exampleZh&&s.examplePinyin&&s.exampleTranslation),`Missing worked example: ${topic.slug}`);}
execFileSync(process.execPath,['marketing/scripts/check-copy.mjs'],{stdio:'inherit'});
if(failures.length){console.error(failures.slice(0,80).join('\n'));console.error(`${failures.length} launch validation failures`);process.exit(1);}
console.log('Launch catalog, protected examples, placeholders and marketing checks passed. Semantic quality requires editorial review.');
