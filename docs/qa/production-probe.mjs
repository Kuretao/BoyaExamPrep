// Run from the repository root: node docs/qa/production-probe.mjs
// Uses a fresh profile, then blocks network and checks an uncached control URL.
import { chromium } from '@playwright/test';
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const base=process.env.PLAYWRIGHT_BASE_URL||'https://kuretao.github.io/BoyaExamPrep/';
const executablePath=process.env.CHROME_PATH||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined);
// A fresh normal profile allows checking PWA eligibility; incognito blocks installs.
const profile=mkdtempSync(join(tmpdir(),'boya-prod-check-'));
const context=await chromium.launchPersistentContext(profile,{headless:true,executablePath,locale:'ru-RU',viewport:{width:390,height:844}});
const page=context.pages()[0]||await context.newPage();
const errors=[],requests=new Set();
page.on('pageerror',error=>errors.push(error.message));
page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
page.on('request',request=>{if(request.url().startsWith('http'))requests.add(new URL(request.url()).origin);});
try{
 const response=await page.goto(base,{waitUntil:'networkidle',timeout:60000});
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:30000});
 const client=await context.newCDPSession(page);await client.send('Page.enable');
 const manifestResult=await client.send('Page.getAppManifest');
 const installability=await client.send('Page.getInstallabilityErrors').catch(error=>({unavailable:error.message}));
 const manifest=JSON.parse(manifestResult.data);
 const runtime=await page.evaluate(async()=>{
  const cachesInfo=await Promise.all((await caches.keys()).map(async key=>({name:key,entries:(await(await caches.open(key)).keys()).length})));
  const timing=performance.getEntriesByType('navigation')[0];
  return {secureContext:isSecureContext,serviceWorker:navigator.serviceWorker.controller?.scriptURL,caches:cachesInfo,navigationMs:Math.round(timing?.duration||0),mobileOverflow:document.documentElement.scrollWidth>innerWidth};
 });
 await page.goto(`${base.replace(/\/$/,'')}/#settings`);
 await page.waitForTimeout(1000);
 const chineseVoices=await page.evaluate(()=>speechSynthesis.getVoices().filter(v=>/^(?:zh(?:[-_](?:CN|SG|TW|Hans))?|cmn(?:[-_].*)?)$/i.test(v.lang)).map(v=>({name:v.name,lang:v.lang,local:v.localService})));
 await page.evaluate(()=>{
  window.__boyaSpeechProbe={state:'not-started'};
  const original=speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak=utterance=>{
   window.__boyaSpeechProbe={state:'requested',lang:utterance.lang,voice:utterance.voice?.name,voiceLang:utterance.voice?.lang,local:utterance.voice?.localService};
   utterance.addEventListener('start',()=>{window.__boyaSpeechProbe.state='started';});
   utterance.addEventListener('end',()=>{window.__boyaSpeechProbe.state='ended';});
   utterance.addEventListener('error',event=>{window.__boyaSpeechProbe.state='error';window.__boyaSpeechProbe.error=event.error;});
   original(utterance);
  };
 });
 await page.getByRole('button',{name:'Проверить китайский голос',exact:true}).click();
 if(chineseVoices.length)await page.waitForFunction(()=>['ended','error'].includes(window.__boyaSpeechProbe.state),{},{timeout:15000}).catch(()=>{});
 const speech=await page.evaluate(()=>window.__boyaSpeechProbe);
 const speechNotice=await page.locator('.speech-error').allTextContents();
 await context.setOffline(true);
 await client.send('Network.enable');
 await client.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 await page.getByRole('button',{name:'Проверить китайский голос',exact:true}).click();
 if(chineseVoices.some(v=>v.local))await page.waitForFunction(()=>['ended','error'].includes(window.__boyaSpeechProbe.state),{},{timeout:15000}).catch(()=>{});
 const offlineSpeech=await page.evaluate(()=>window.__boyaSpeechProbe);
 await page.reload();await page.locator('main h1').waitFor();
 const offlineReload={heading:await page.locator('main h1').innerText(),offline:await page.evaluate(()=>!navigator.onLine)};
 const networkControl=await context.newPage();let networkBlocked=false;let networkError='';
 try{await networkControl.goto('https://kuretao.github.io/?hanzisprint-offline-control=1',{timeout:10000});}catch(error){networkError=error.message.split('\n')[0];networkBlocked=/ERR_INTERNET_DISCONNECTED/.test(networkError);}finally{await networkControl.close();}
 if(!networkBlocked)throw Error('Network control request was not blocked: '+networkError);
 offlineReload.networkControl={blocked:networkBlocked,error:networkError};
 await client.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 await context.setOffline(false);
 const report={offlineSpeech,offlineReload,checkedAt:new Date().toISOString(),url:base,httpStatus:response.status(),finalUrl:response.url(),title:await page.title(),manifest:{url:manifestResult.url,start_url:manifest.start_url,scope:manifest.scope,display:manifest.display,icons:manifest.icons,errors:manifestResult.errors},installability,runtime,speech:{...speech,availableMandarinVoices:chineseVoices.length,notice:speechNotice},requestOrigins:[...requests],consoleErrors:errors,limits:['No physical iPhone or Android install performed','No acoustic assessment of speech','Network exit location must be verified separately; this probe cannot establish mainland China reachability']};
 writeFileSync('docs/production-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 if(response.status()!==200||!runtime.secureContext||runtime.mobileOverflow||errors.length||manifestResult.errors?.length||installability.installabilityErrors?.length)process.exitCode=1;
}finally{await context.close();rmSync(profile,{recursive:true,force:true});}
