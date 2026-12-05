import { defineConfig } from 'vite';
import i18nJsx from './scripts/i18n-jsx.mjs';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
const base=process.env.BOYA_BASE_PATH||'/';
export default defineConfig({
 base,
 plugins:[react({babel:{plugins:[i18nJsx]}}),tailwindcss(),VitePWA({registerType:'autoUpdate',includeAssets:['favicon.svg','brand/*','licenses/*'],manifest:{name:'HanziSprint — Chinese, one step at a time',short_name:'HanziSprint',description:'Free Chinese practice: vocabulary, grammar, conversations and exams. Independent original learning materials.',lang:'en',start_url:base,scope:base,display:'standalone',background_color:'#f7f8fa',theme_color:'#ba333a',icons:[{src:'icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]},workbox:{globIgnores:['hanzi/**'],globPatterns:['**/*.{js,css,html,png,svg,json,woff2}'],maximumFileSizeToCacheInBytes:5*1024*1024,cleanupOutdatedCaches:true,navigateFallback:`${base}index.html`}})],
 server:{port:5173,strictPort:true},preview:{port:4173,strictPort:true},build:{chunkSizeWarningLimit:1500},
});
