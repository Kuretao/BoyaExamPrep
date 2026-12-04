import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
await mkdir('public/icons',{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const page=await browser.newPage();
for(const size of [192,512]){await page.setViewportSize({width:size,height:size});await page.setContent(`<html><body style="margin:0;background:#b9323b;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center"><div style="color:white;font:normal ${size*.64}px 'Songti SC','PingFang SC',serif;transform:translateY(-3%)">博</div></body></html>`);await page.screenshot({path:`public/icons/icon-${size}.png`});}
await browser.close();
