import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const base=process.env.PLAYWRIGHT_BASE_URL||'http://localhost:4173/';
const out='marketing/assets';
for(const folder of ['screenshots','banners','demos','frames'])await mkdir(`${out}/${folder}`,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined)});
const routes=['dashboard','cards','grammar','chat','exam','writing','tones','settings','support'];
const screenshots=[];
try{
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ru-RU',reducedMotion:'reduce'});
 await context.addInitScript(()=>{localStorage.setItem('hanzisprint-locale','ru');localStorage.setItem('hanzisprint-analytics-consent','declined');});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const route of routes){await page.goto(`${base.replace(/\/$/,'')}/#${route}`,{waitUntil:'networkidle'});await page.locator('main h1').waitFor();if(route==='writing')await page.locator('.writing-canvas svg').waitFor();await page.screenshot({path:`${out}/screenshots/${route}-mobile.png`});screenshots.push(route);}
 await page.goto(`${base.replace(/\/$/,'')}/#cards`,{waitUntil:'networkidle'});await page.screenshot({path:`${out}/frames/card-front.png`});await page.getByRole('button',{name:'Показать ответ'}).click();await page.screenshot({path:`${out}/frames/card-back.png`});await page.locator('.rating-2').click();await page.screenshot({path:`${out}/frames/card-next.png`});
 await page.goto(`${base.replace(/\/$/,'')}/#chat`,{waitUntil:'networkidle'});await page.screenshot({path:`${out}/frames/chat-start.png`});await page.locator('.chat-choices button').first().click();await page.locator('.typing').waitFor({state:'detached'});await page.screenshot({path:`${out}/frames/chat-reply.png`});
 await page.setViewportSize({width:1440,height:1000});await page.goto(`${base.replace(/\/$/,'')}/#dashboard`,{waitUntil:'networkidle'});await page.screenshot({path:`${out}/screenshots/dashboard-desktop.png`});
 await page.goto(`${base.replace(/\/$/,'')}/welcome/`,{waitUntil:'networkidle'});await page.screenshot({path:`${out}/screenshots/landing-desktop.png`});await page.setViewportSize({width:390,height:844});await page.screenshot({path:`${out}/screenshots/landing-mobile.png`});
 // Localized screenshots use genuine locale switching in separate clean profiles.
 for(const locale of ['en','zh']){
  const localized=await browser.newContext({viewport:{width:390,height:844},locale:locale==='zh'?'zh-CN':'en-US',reducedMotion:'reduce'});
  await localized.addInitScript(()=>localStorage.setItem('hanzisprint-analytics-consent','declined'));
  const lp=await localized.newPage();await lp.goto(`${base.replace(/\/$/,'')}/#${locale==='zh'?'grammar':'cards'}`,{waitUntil:'networkidle'});
  await lp.locator('main h1').waitFor();await lp.screenshot({path:`${out}/screenshots/${locale==='zh'?'grammar':'cards'}-${locale}-mobile.png`});
  await localized.close();
 }
 const logo=await readFile('public/favicon.svg','utf8');
 const capture=async(path)=>`data:image/png;base64,${(await readFile(path)).toString('base64')}`;
 const bannerData={ru:{eyebrow:'КИТАЙСКИЙ В ВАШЕМ РИТМЕ',headline:'Маленький шаг.<br>Каждый день.',sub:'Слова, диалоги и практика.<br>Бесплатно. Без регистрации.',cta:'Откройте HanziSprint',screen:'cards'},en:{eyebrow:'CHINESE AT YOUR PACE',headline:'Small steps.<br>Real practice.',sub:'Words. Conversations. Confidence.<br>Free. No account needed.',cta:'Try HanziSprint',screen:'cards-en'},zh:{eyebrow:'每天一点，持续进步',headline:'学一点。<br>练一点。',sub:'词汇、对话、模拟练习。<br>免费使用，无需注册。',cta:'开始使用 HanziSprint',screen:'grammar-zh'}};
 // Captured screens are real, freshly created demo sessions, not personal history.
 for(const [locale,c] of Object.entries(bannerData)){
  const screen=await capture(`${out}/screenshots/${c.screen}-mobile.png`);
  await page.setViewportSize({width:1080,height:1920});
  await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:#142b3d;color:white;font-family:Arial,'PingFang SC',sans-serif;padding:68px 76px;width:1080px;height:1920px;overflow:hidden}.brand{display:flex;align-items:center;gap:20px;font-size:44px;font-weight:700}.brand svg{width:72px}.eyebrow{font-size:23px;letter-spacing:3px;color:#8de1cb;margin-top:52px}h1{font-size:88px;line-height:1.05;letter-spacing:-3px;margin:24px 0}p{font-size:32px;line-height:1.4;color:#ccdde5;margin:26px 0}.phone{width:515px;height:1060px;overflow:hidden;border:10px solid #496273;border-radius:44px;margin:32px auto 25px;box-shadow:24px 30px 0 #203e52}.phone img{display:block;width:100%}.cta{font-size:31px;font-weight:700;text-align:center;color:#8de1cb}.url{text-align:center;font-size:23px;color:#d2e3eb;margin-top:10px}.note{font-size:18px;text-align:center;color:#a5c1cf;margin-top:12px}</style><div class="brand">${logo}HanziSprint</div><div class="eyebrow">${c.eyebrow}</div><h1>${c.headline}</h1><p>${c.sub}</p><div class="phone"><img src="${screen}"></div><div class="cta">${c.cta}</div><div class="url">kuretao.github.io/BoyaExamPrep/</div><div class="note">${locale==='ru'?'На экране — демо приложения':locale==='zh'?'图中为应用演示':'Actual app demo'}</div>`);
  await page.screenshot({path:`${out}/banners/${locale}-9x16.png`});
 }
 const slides=[['Один маленький шаг','Китайский, который становится привычкой.','dashboard'],['Вспомнить. Проверить. Повторить.','Карточки с интервальным повторением.','cards'],['Понять, как устроена фраза','Правило, примеры и ваша практика.','grammar'],['Попробовать настоящий разговор','Сценарии с ветвлением и самопроверкой.','chat'],['Проверить себя без давления','Тренировочный экзамен и разбор ответов.','exam'],['Продолжайте завтра','Бесплатно. Без регистрации. Офлайн после загрузки.','writing']];
 for(const [i,[title,sub,route]] of slides.entries()){
  const screen=await capture(`${out}/screenshots/${route}-mobile.png`);await page.setViewportSize({width:1080,height:1920});await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:#142b3d;color:white;font:26px Arial,'PingFang SC',sans-serif;padding:65px;width:1080px;height:1920px}.brand{display:flex;gap:20px;align-items:center;font-size:40px;font-weight:bold}.brand svg{width:65px}h1{font-size:73px;line-height:1.08;margin:55px 0 22px;max-width:930px;letter-spacing:-2px}.sub{font-size:31px;line-height:1.4;color:#b8d5df;min-height:88px}.phone{margin:30px auto;width:530px;height:1120px;border:9px solid #4c6a7c;border-radius:34px;overflow:hidden;box-shadow:20px 22px 0 #203e52}.phone img{width:100%;display:block}.url{text-align:center;font-size:26px;color:#8de1cb;margin-top:36px}.label{text-align:center;font-size:19px;color:#a4beca;margin-top:17px}</style><div class="brand">${logo} HanziSprint</div><h1>${title}</h1><div class="sub">${sub}</div><div class="phone"><img src="${screen}"></div><div class="url">kuretao.github.io/BoyaExamPrep/</div><div class="label">Демонстрационная сессия · без личных данных</div>`);await page.screenshot({path:`${out}/frames/slide-${i+1}.png`});
 }
 await writeFile(`${out}/capture-report.json`,JSON.stringify({capturedAt:new Date().toISOString(),source:base,screenshots,viewport:{width:390,height:844},bannerSize:{width:1080,height:1920},personalData:false,sourceSessions:'Fresh local demonstration sessions',consoleErrors:errors,limits:['Desktop Chromium with mobile viewport','Banners use matching RU/EN/ZH interface screenshots and localized ad copy','No endorsements or user performance claims']},null,2));
 if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close()}
console.log('Actual app screenshots, 3 vertical banners and presentation frames created.');
