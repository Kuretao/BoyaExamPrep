import type { Word } from '../data/types';
export function parseCSV(text:string):Record<string,string>[] {
 const rows:string[][]=[]; let row:string[]=[],cell='',quoted=false;
 const delimiter=text.split('\n')[0].includes(';')?';':',';
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===delimiter&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(Boolean))rows.push(row);row=[];cell='';}else cell+=c;}
 if(quoted)throw new Error('В CSV не закрыты кавычки.');row.push(cell);if(row.some(Boolean))rows.push(row);
 const headers=rows.shift()?.map(s=>s.trim().replace(/^\uFEFF/,''))??[];
 return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??''])));
}
export function importWords(text:string,json:boolean,existing:Word[]):{words:Word[];skipped:number}{
 const parsed:unknown=json?JSON.parse(text):parseCSV(text);
 if(!Array.isArray(parsed))throw new Error('Нужен JSON-массив слов.');
 if(parsed.length>5000)throw new Error('Не более 5000 слов за один импорт.');
 const seen=new Set(existing.map(w=>w.hanzi));const words:Word[]=[];let skipped=0;
 parsed.forEach((raw,i)=>{if(!raw||typeof raw!=='object')throw new Error(`Строка ${i+1}: ожидается объект.`);const r=raw as Record<string,unknown>;
 const field=(key:string)=>typeof r[key]==='string'?(r[key] as string).trim():'';
 const hanzi=field('hanzi'),pinyin=field('pinyin'),ru=field('ru');
 if(!hanzi||!pinyin||!ru)throw new Error(`Строка ${i+1}: обязательны hanzi, pinyin и ru.`);
 if(hanzi.length>40||pinyin.length>150||ru.length>300)throw new Error(`Строка ${i+1}: слишком длинное поле.`);
 const lesson=Number(r.studyLesson??r.lesson??1);if(!Number.isInteger(lesson)||lesson<1||lesson>30)throw new Error(`Строка ${i+1}: studyLesson от 1 до 30.`);
 if(seen.has(hanzi)){skipped++;return;}seen.add(hanzi);
 words.push({id:`user-${crypto.randomUUID()}`,hanzi,pinyin,ru,meanings:Array.isArray(r.meanings)?r.meanings.filter((x):x is string=>typeof x==='string'):ru.split(';'),pos:field('pos')||'не указано',lesson:null,studyLesson:lesson,category:field('category')||'Мои слова',example:field('example'),examplePinyin:field('examplePinyin'),exampleRu:field('exampleRu'),source:'user'});
 });return {words,skipped};
}
