import raw from './vocabulary-data.json';
import type { Word } from './types';
import { lessons } from './lessons';
const parts:Record<string,string>={phrase:'выражение',pronoun:'местоимение',adjective:'прилагательное',verb:'глагол',noun:'существительное',adverb:'наречие',particle:'частица',measure:'счётное слово',numeral:'числительное',conjunction:'союз',preposition:'предлог'};
export const words:Word[]=raw.map((row,i)=>{const [n,hanzi,pinyin,ru,pos,example,examplePinyin,exampleRu]=row.map(String);return {id:`w${i+1}`,hanzi,pinyin,ru,meanings:ru.split(',').map(x=>x.trim()),pos:parts[pos]??pos,lesson:null,studyLesson:Number(n),category:lessons[Number(n)-1].ru,example,examplePinyin,exampleRu,source:'original-thematic'};});

const synonyms:Record<string,string[]>={'认识':['знать','быть знакомым','знакомиться'],'你好':['здравствуйте'],'谢谢':['благодарю'],'对不起':['извини','простите'],'没关系':['не страшно','все в порядке'],'请':['пожалуйста'],'一':['1'],'二':['2'],'两':['2'],'三':['3'],'四':['4'],'五':['5'],'六':['6'],'七':['7'],'八':['8'],'九':['9'],'十':['10'],'零':['0'],'家':['семья','дом'],'去':['идти','ехать'],'来':['приходить','приезжать'],'好':['хорошо','хороший'],'不客气':['пожалуйста']};
for(const word of words)word.meanings=[...new Set([...word.meanings,...(synonyms[word.hanzi]??[])])];
