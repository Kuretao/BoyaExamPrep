export type Provenance = 'original-thematic' | 'user';
export interface Word {
  id: string; hanzi: string; pinyin: string; ru: string; meanings: string[]; pos: string;
  lesson: number | null; studyLesson: number; category: string;
  example: string; examplePinyin: string; exampleRu: string;
  source: Provenance;
}
export interface GrammarTopic {
  id: string; title: string; studyLesson: number; lesson: number | null;
  formula: string; explanation: string; mistake: string;
  examples: { zh: string; pinyin: string; ru: string }[];
  incorrect: { zh: string; correction: string; why: string };
  exercises: { prompt: string; options: string[]; answer: string; explanation: string }[];
  source: Provenance;
}
export interface DialogueNode {
  id: string; zh: string; pinyin: string; ru: string; hint: string;
  answers: string[];
  choices: { text: string; next: string | null; response?: string }[];
  next: string | null;
}
export interface Dialogue {
  id: string; characterId: string; title: string; studyLesson: number;
  description: string; nodes: DialogueNode[]; source: Provenance;
}
export interface Character { id: string; name: string; pinyin: string; role: string; avatar: string; color: string; description: string }
export type QuestionType = 'vocabulary' | 'pinyin' | 'tones' | 'gap' | 'grammar' | 'order' | 'correction' | 'ru-zh' | 'zh-ru' | 'reading' | 'listening' | 'dialogue' | 'oral';
export type Section = 'Лексика' | 'Грамматика' | 'Чтение' | 'Аудирование' | 'Предложения' | 'Письмо' | 'Устная часть';
export interface Question {
 id: string; type: QuestionType; section: Section; studyLesson: number; prompt: string;
 options?: string[]; answers: string[]; explanation: string; audio?: string;
 passage?: string; tokens?: string[]; wordId?: string; grammarId?: string; selfCheck?: boolean;
}
