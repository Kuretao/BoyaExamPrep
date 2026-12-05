import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { StoreProvider } from './lib/store';
import './style.css';
import {I18nProvider} from './i18n/provider';
import {initialLocale,loadLocale,languageTags,isLocale,getLocale} from './i18n/runtime';
registerSW({immediate:true,onOfflineReady(){window.dispatchEvent(new Event('boya-offline-ready'));}});
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();(window as unknown as Record<string,unknown>).boyaInstallPrompt=event;});
if('speechSynthesis'in window){speechSynthesis.getVoices();}
const sharedLang=location.hash.startsWith('#shared?')?new URLSearchParams(location.hash.slice(8)).get('lang'):null;
const locale=isLocale(sharedLang)?sharedLang:initialLocale();
void loadLocale(locale).catch(()=>loadLocale('ru')).then(()=>{document.documentElement.lang=languageTags[getLocale()];
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><I18nProvider><StoreProvider><App/></StoreProvider></I18nProvider></React.StrictMode>);
});
