import type { CharacterJson } from 'hanzi-writer';
let pending:Promise<Record<string,CharacterJson>>|undefined;
export async function loadHanzi(character:string):Promise<CharacterJson>{
 if(!pending)pending=fetch(`${import.meta.env.BASE_URL}hanzi-data.json`).then(async response=>{
  if(!response.ok)throw new Error('Нет локальных данных черт');
  return response.json() as Promise<Record<string,CharacterJson>>;
 }).catch(error=>{pending=undefined;throw error;});
 const bundle=await pending;
 if(!bundle[character])throw new Error('Нет данных этого иероглифа');
 return bundle[character];
}
