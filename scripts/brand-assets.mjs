import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const logo=await readFile('public/favicon.svg','utf8');
await mkdir('public/brand',{recursive:true});await mkdir('public/icons',{recursive:true});
await writeFile('public/brand/logo.svg',logo);
const executablePath=process.env.CHROME_PATH||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined);
const browser=await chromium.launch({executablePath});
try{const page=await browser.newPage();for(const size of [192,512]){await page.setViewportSize({width:size,height:size});await page.setContent(`<style>body{margin:0;background:#bf3b41;display:grid;place-items:center;height:100vh}svg{width:74%;height:74%}</style>${logo}`);await page.screenshot({path:`public/icons/icon-${size}.png`});}
 await page.setViewportSize({width:1200,height:630});await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:#142b3d;color:white;font-family:Arial,'PingFang SC',sans-serif;padding:58px 70px;width:1200px;height:630px}.brand{display:flex;align-items:center;gap:18px;font-size:32px;font-weight:700}.brand svg{width:66px}h1{font-size:74px;letter-spacing:-3px;line-height:1.03;max-width:850px;margin:54px 0 24px}p{font-size:27px;color:#c4d9e5}.chip{display:inline-block;color:#8de1cb;font-size:20px;border:1px solid #537383;padding:10px 18px;border-radius:30px;margin-right:12px}.hanzi{position:absolute;right:67px;top:180px;color:#345666;font-size:230px;z-index:-0}.copy{position:relative;z-index:1}</style><div class="brand">${logo} HanziSprint</div><div class="hanzi">学</div><div class="copy"><h1>Chinese.<br>One small step a day.</h1><p>Flashcards · conversations · practice exams</p><span class="chip">Free</span><span class="chip">No account</span><span class="chip">Offline ready</span></div>`);await page.screenshot({path:'public/brand/social-preview.png'});
}finally{await browser.close()}
console.log('Original SVG logo, 192/512 PWA icons and 1200×630 social preview created.');
