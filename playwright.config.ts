import { defineConfig, devices } from '@playwright/test';
const remote=process.env.PLAYWRIGHT_BASE_URL;
const executablePath=process.env.CHROME_PATH||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined);
export default defineConfig({testDir:'./tests/e2e',fullyParallel:false,workers:1,timeout:60000,expect:{timeout:12000},reporter:[['list'],['html',{open:'never'}]],use:{locale:'ru-RU',baseURL:remote||'http://localhost:4173',trace:'retain-on-failure',screenshot:'only-on-failure',launchOptions:{executablePath}},projects:[{name:'desktop',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:1000}}},{name:'mobile',use:{...devices['Pixel 7']}}],...(remote?{}:{webServer:{command:'npm run preview',port:4173,reuseExistingServer:true}})});
