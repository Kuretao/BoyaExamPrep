import type {Word,GrammarTopic,Dialogue,Character,Question} from '../data/types';
import {activeCourse,type CourseDefinition} from './courses';
export interface CoursePack{manifest:CourseDefinition;words:Word[];grammar:GrammarTopic[];dialogues:Dialogue[];characters:Character[];questions:Question[];}
export type CourseLoader=()=>Promise<CoursePack>;
// Add new courses through loaders/manifests. UI locales are not learning languages.
// A new pack must use stable namespaced IDs and its own progress key.
export const courseLoaders:Record<string,CourseLoader>={
 [activeCourse.id]:async()=>{const [words,grammar,dialogues,questions]=await Promise.all([import('../data/words'),import('../data/grammar'),import('../data/dialogues'),import('../data/questions')]);return {manifest:activeCourse,words:words.words,grammar:grammar.grammar,dialogues:dialogues.dialogues,characters:dialogues.characters,questions:questions.questions};}
};
export function courseStorageKey(id:string){return id===activeCourse.id?'boya-prep-v1':`hanzisprint-course:${id}:v1`;}
export async function loadCoursePack(id:string){if(!Object.hasOwn(courseLoaders,id))throw Error('Unknown course');const pack=await courseLoaders[id]();for(const items of [pack.words,pack.grammar,pack.dialogues,pack.questions]){if(new Set(items.map(x=>x.id)).size!==items.length)throw Error('Duplicate content IDs');}return pack;}
