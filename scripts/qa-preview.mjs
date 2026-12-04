import { chromium } from '@playwright/test';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://localhost:4173');await page.waitForTimeout(700);
await page.screenshot({path:'docs/desktop.png',fullPage:true});
console.log({title:await page.title(),errors,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)});
await page.setViewportSize({width:390,height:844});await page.waitForTimeout(500);await page.screenshot({path:'docs/mobile.png',fullPage:true});
await page.screenshot({path:'docs/mobile-viewport.png'});
console.log({mobileOverflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)});
await page.setViewportSize({width:1440,height:1000});await page.waitForTimeout(500);
await page.getByRole('button',{name:'Переключить тему'}).click();await page.waitForTimeout(200);await page.screenshot({path:'docs/dark.png',fullPage:true});
await page.setViewportSize({width:320,height:780});await page.waitForTimeout(500);
const overflows=[];
for(const section of ['dashboard','dictionary','cards','grammar','chat','tests','exam','tones','writing','sprint','settings']){
 await page.goto(`http://localhost:4173/#${section}`);await page.waitForTimeout(200);
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))overflows.push(section);
}
console.log({narrow320Overflow:overflows,errors});
await browser.close();
