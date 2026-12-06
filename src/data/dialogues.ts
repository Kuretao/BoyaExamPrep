import packs from './dialogue-packs.json';
import expansion from './dialogue-expansion.json';
import type { Character,Dialogue } from './types';
export const characters:Character[]=[
 {id:'xiaoyu',name:'小雨',pinyin:'Xiǎoyǔ',role:'Подруга',avatar:'雨',color:'#f3dedc',description:'Знакомства, увлечения и повседневная жизнь в Чэнду.'},
 {id:'xiaoming',name:'小明',pinyin:'Xiǎomíng',role:'Друг',avatar:'明',color:'#dce8e1',description:'Обед после занятий, игры, спорт и совместные планы.'},
 {id:'teacher',name:'王老师',pinyin:'Wáng lǎoshī',role:'Преподаватель',avatar:'王',color:'#e6e2f0',description:'Вопросы устного экзамена и развёрнутые ответы.'},
 {id:'driver',name:'李师傅',pinyin:'Lǐ shīfu',role:'Водитель',avatar:'李',color:'#f0e6d6',description:'Адреса, направления, поездки и оплата.'},
 {id:'seller',name:'陈阿姨',pinyin:'Chén āyí',role:'Продавец',avatar:'陈',color:'#e8e2d8',description:'Покупки, размеры и цвета.'},
 {id:'waiter',name:'小林',pinyin:'Xiǎolín',role:'Официант',avatar:'林',color:'#e0e8f0',description:'Заказ еды и уточнение состава блюд.'},
 {id:'doctor',name:'周医生',pinyin:'Zhōu yīshēng',role:'Врач',avatar:'周',color:'#dcece6',description:'Учебная практика описания самочувствия.'},
 {id:'dorm',name:'张阿姨',pinyin:'Zhāng āyí',role:'Общежитие',avatar:'张',color:'#eee0e8',description:'Заселение и бытовые вопросы.'},
 {id:'classmate',name:'刘同学',pinyin:'Liú tóngxué',role:'Одногруппник',avatar:'刘',color:'#e7e7f3',description:'Совместное выступление и учебные задания.'}
];
// An alternative answer at turn 3 leads to a different interlocutor question.
const alternate=[
'我们先聊爱好吧。','我们留电话号码吧。','先聊生日礼物吧。','星期天见面吧。','我想吃米饭。','我们出去走走吧。','我们去散步吧。','先聊音乐吧。','我先运动。','我想去博物馆。',
'先聊运动吧。','我先介绍弟弟吧。','去校外的小店吧。','先买吃的吧。','去空教室吧。','去看展览吧。','我想玩纸牌。','我们去跑步吧。','先坐下聊天吧。','先练口语吧。',
'我想介绍我的爱好。','我先介绍食物。','我先谈他们的爱好。','我先介绍下午的课。','我想介绍食堂。','先谈汉字吧。','我先介绍冬天。','我介绍晚上的安排。','我想先练习“有”。','我想说明天的计划。',
'去北门。','去学生宿舍。','走市区道路吧。','向右拐。','在停车场下。','我想先了解停车费。','聊聊中国的生活吧。','我付现金。','我坐在后面。','去火车站。',
'我想试黑色的。','我先看热菜。','我先说体温。','我想先了解宿舍规定。','我想负责照片。'
];
const thematicLessons:Record<string,number>={'xiaoyu-contact':8,'xiaoyu-birthday':15,'xiaoyu-restaurant':18,'xiaoyu-weather-plan':11,'xiaoyu-evening':16,'xiaoyu-morning':24,'xiaoming-family':10,'xiaoming-shopping':9,'xiaoming-weekend':16,'xiaoming-home-visit':17,'xiaoming-sports':25,'teacher-family':10,'teacher-weather':11,'teacher-daily-routine':24,'teacher-university':5,'teacher-country':2,'driver-address':4,'driver-university':5,'driver-directions':4,'driver-small-talk':2,'driver-fare':9,'driver-payment':9,'driver-route':29,'driver-stop':13,'seller-clothes':14,'waiter-order':18,'doctor-clinic':22,'dorm-check-in':4};
export const dialogues:Dialogue[]=[...packs,...expansion].map((p,i)=>{
 const turns=[...p.turns,['好的，谢谢！下次见。','Hǎo de, xièxie! Xià cì jiàn.','Хорошо, спасибо! До следующей встречи.','再见！']];
 return {id:p.id,characterId:p.characterId,title:p.title,studyLesson:thematicLessons[p.id]??p.studyLesson,description:p.description,source:'original-thematic',nodes:turns.map(([zh,pinyin,ru,answer],j)=>{
 const next=j===3||j===4?'n5':j===turns.length-1?null:`n${j+1}`;
 const primary=answer.replace('我在北京大学学习。','我在西南财经大学学习。').replace('我去北京语言大学。','我去西南财经大学。');
 return {id:`n${j}`,zh,pinyin,ru,hint:'Ответьте коротким полным предложением; можно использовать вымышленные данные.',answers:j===2?[primary,((p as {alternate?:string}).alternate??alternate[i])]:[primary],choices:j===2?[{text:primary,next:'n3'},{text:((p as {alternate?:string}).alternate??alternate[i]),next:'n4'}]:[{text:primary,next}],next};
 })};
});
