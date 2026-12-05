// Course IDs are independent of interface language and publisher/book references.
export interface CourseDefinition{id:string;learningLanguage:string;level:string;title:string;version:number;provenance:'original';lessonCount:number;optionalBookReference?:{title:string;isbn:string};}
export const courses:CourseDefinition[]=[{id:'mandarin-foundations',learningLanguage:'zh-CN',level:'A0–A1',title:'Китайский: первые шаги',version:1,provenance:'original',lessonCount:30,optionalBookReference:{title:'Boya Chinese Elementary Starter I, third edition',isbn:'9787301344965'}}];
export const activeCourse=courses[0];
export const product={name:'HanziSprint',url:'https://kuretao.github.io/BoyaExamPrep/',repository:'https://github.com/Kuretao/BoyaExamPrep',supportCurrency:'CNY'} as const;
