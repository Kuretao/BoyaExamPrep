import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { StoreProvider } from './lib/store';
import './style.css';
registerSW({immediate:true,onOfflineReady(){window.dispatchEvent(new Event('boya-offline-ready'));}});
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();(window as unknown as Record<string,unknown>).boyaInstallPrompt=event;});
if('speechSynthesis'in window){speechSynthesis.getVoices();}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><StoreProvider><App/></StoreProvider></React.StrictMode>);
