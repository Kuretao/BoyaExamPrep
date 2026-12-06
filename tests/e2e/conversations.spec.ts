import {test,expect,type Page} from '@playwright/test';

const base=(process.env.PLAYWRIGHT_BASE_URL||'http://localhost:4173').replace(/\/$/,'');
async function openChat(page:Page){
 await page.goto(`${base}/#chat`);
 await expect(page.locator('.message.assistant').first()).toBeVisible();
}

test('translations are opt-in for each message and never leak through the composer',async({page})=>{
 await openChat(page);
 const translation='Привет, меня зовут Сяоюй. А тебя?';
 await expect(page.locator('.messenger')).not.toContainText(translation);
 await expect(page.locator('.messages .pinyin')).toHaveCount(0);
 const first=page.locator('.message.assistant').first();
 await first.getByRole('button',{name:'Показать перевод',exact:true}).click();
 await expect(first.locator('.message-translation')).toHaveText(translation);
 await expect(first.locator('.pinyin')).toHaveCount(0);
 await first.getByRole('button',{name:'Показать pinyin',exact:true}).click();
 await expect(first.locator('.pinyin')).toContainText('Nǐ hǎo');
 await page.locator('.chat-choices button').first().click();
 await expect(page.locator('.message.assistant')).toHaveCount(2);
 await expect(page.locator('.message.assistant').last().locator('.message-translation')).toHaveCount(0);
 await expect(page.locator('.message.assistant').last().locator('.pinyin')).toHaveCount(0);
 await expect(first.locator('.message-translation')).toBeVisible();
 await first.getByRole('button',{name:'Скрыть перевод',exact:true}).click();
 await expect(first.locator('.message-translation')).toHaveCount(0);
 await page.reload();
 await expect(page.locator('.message.assistant')).toHaveCount(2);
 await expect(page.locator('.message-translation,.messages .pinyin')).toHaveCount(0);
 await page.getByRole('button',{name:'Начать диалог заново',exact:true}).click();
 await expect(page.locator('.message.assistant')).toHaveCount(1);
 await expect(page.locator('.message-translation')).toHaveCount(0);
});

test('mode changes reset reveals and oral transcripts stay local to one question',async({page})=>{
 await openChat(page);
 await page.getByRole('button',{name:'Показать перевод',exact:true}).click();
 await page.getByRole('button',{name:'Контрольная',exact:true}).click();
 await expect(page.locator('.message-translation,.message-reveals,.chat-choices')).toHaveCount(0);
 await page.getByRole('button',{name:'Устный экзамен',exact:true}).click();
 await expect(page.locator('.message-zh')).toHaveCount(0);
 await page.getByRole('button',{name:'Показать текст вопроса',exact:true}).click();
 await expect(page.locator('.message-zh')).toHaveCount(1);
 await expect(page.locator('.message-translation')).toHaveCount(0);
 await page.getByRole('button',{name:'Ответил устно — продолжить',exact:true}).click();
 await expect(page.locator('.message.assistant')).toHaveCount(2);
 await expect(page.locator('.message.assistant').last().locator('.audio-message')).toBeVisible();
 await expect(page.locator('.message.assistant').last().locator('.message-zh')).toHaveCount(0);
 await page.getByRole('button',{name:'Практика',exact:true}).click();
 await expect(page.locator('.message-translation,.messages .pinyin')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Показать перевод',exact:true})).toHaveCount(2);
});

test('full catalog, range filter, search and a new alternative branch work offline',async({page,context})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await openChat(page);
 await page.getByRole('button',{name:/Все собеседники/}).click();
 await expect(page.locator('.scenario-list>button')).toHaveCount(59);
 const range=page.getByRole('checkbox',{name:/Только темы из настроек/});
 await expect(range).not.toBeChecked();
 await page.getByLabel('Поиск сценариев',{exact:true}).fill('Wi-Fi');
 await expect(page.locator('.scenario-list>button')).toHaveCount(1);
 await range.check();
 await expect(page.locator('.scenario-list>button')).toHaveCount(0);
 await expect(page.locator('.chat-input')).toHaveCount(0);
 await range.uncheck();
 await expect(page.locator('.messenger-header')).toContainText('Подключаем Wi-Fi');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);
 for(let i=0;i<2;i++){
  await page.locator('.chat-choices button').first().click();
  await expect(page.locator('.typing')).toHaveCount(0);
 }
 await expect(page.locator('.chat-choices button')).toHaveCount(2);
 await page.locator('.chat-choices button').nth(1).click();
 await expect(page.locator('.typing')).toHaveCount(0);
 await expect(page.locator('.message.assistant').last()).toContainText('电脑的无线网络打开了吗');
 for(let i=0;i<5;i++){
  await page.locator('.chat-choices button').first().click();
  await expect(page.locator('.typing')).toHaveCount(0);
 }
 await expect(page.locator('.conversation-complete')).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:/Все собеседники/}).click();
 await page.getByLabel('Поиск сценариев',{exact:true}).fill('wu2xian4');
 await expect(page.locator('.scenario-list>button')).toHaveCount(1);
 await expect(page.locator('.conversation-complete')).toBeVisible();
 await expect(page.locator('.message-translation')).toHaveCount(0);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('boya-prep-v1')!).chats['dorm-wifi'].completed)).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
});

test('new scenarios and reveal controls are translated in every language',async({page})=>{
 await openChat(page);
 await page.getByRole('button',{name:/Все собеседники/}).click();
 const cases=[
  ['en','Reporting a repair','Show translation','Hello, what is wrong in the room?'],
  ['zh','报修','显示翻译','你好，房间里有什么问题？'],
  ['ko','고장 신고하기','번역 보기','안녕하세요, 방에 무슨 문제가 있나요?'],
  ['vi','Báo hỏng để sửa chữa','Hiện bản dịch','Xin chào, phòng có vấn đề gì?'],
  ['th','แจ้งซ่อม','แสดงคำแปล','สวัสดี ในห้องมีปัญหาอะไรคะ'],
  ['es','Avisar de una avería','Mostrar traducción','Hola, ¿qué problema hay en la habitación?'],
 ];
 for(const [locale,title,reveal,translation] of cases){
  await page.locator('.language-picker select').selectOption(locale);
  await expect(page.locator('html')).toHaveAttribute('lang',locale==='zh'?'zh-CN':locale);
  await page.locator('.conversation-catalog input:not([type=checkbox])').fill(title);
  await expect(page.locator('.scenario-list>button')).toHaveCount(1);
  await expect(page.locator('.messenger-header')).toContainText(title);
  // Selecting a different locale may retain the same chat; ensure this is a fresh reveal.
  await page.locator('.messenger-header button').click();
  await expect(page.locator('.message-translation')).toHaveCount(0);
  await page.getByRole('button',{name:reveal,exact:true}).click();
  await expect(page.locator('.message-translation')).toHaveText(translation);
  expect(await page.locator('.conversation-catalog').innerText()).not.toMatch(/[А-Яа-яЁё]/);
 }
});
