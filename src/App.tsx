import { useEffect, useState, lazy, Suspense } from 'react';
import { LayoutDashboard, BookOpen, Layers, MessagesSquare, NotebookPen, ClipboardCheck, GraduationCap, AudioLines, PenTool, Zap, Settings, Moon, Sun, Menu, X, WifiOff, CheckCircle2, ChevronDown, PanelLeftClose } from 'lucide-react';
import { useStore } from './lib/store';
import { Dashboard } from './pages/Dashboard';
import { Dictionary } from './pages/Dictionary';
import { Flashcards } from './pages/Flashcards';
import { Grammar } from './pages/Grammar';
import { Conversations } from './pages/Conversations';
const Assessment=lazy(()=>import('./pages/Assessment').then(module=>({default:module.Assessment})));
const Pronunciation=lazy(()=>import('./pages/Practice').then(module=>({default:module.Pronunciation})));
const Writing=lazy(()=>import('./pages/Practice').then(module=>({default:module.Writing})));
const Sprint=lazy(()=>import('./pages/Settings').then(module=>({default:module.Sprint})));
const SettingsPage=lazy(()=>import('./pages/Settings').then(module=>({default:module.SettingsPage})));
const navigation=[
 {group:'МОЁ ОБУЧЕНИЕ',items:[['dashboard','Обзор',LayoutDashboard],['dictionary','Словарь',BookOpen],['cards','Карточки',Layers],['grammar','Грамматика',NotebookPen],['chat','Живые диалоги',MessagesSquare]]},
 {group:'ПРАКТИКА И ПРОВЕРКА',items:[['tests','Контрольные',ClipboardCheck],['exam','Пробный экзамен',GraduationCap],['tones','Тоны и произношение',AudioLines],['writing','Иероглифы',PenTool]]},
 {group:'ФИНИШНАЯ ПРЯМАЯ',items:[['sprint','Exam Sprint',Zap]]},
] as const;
export type Navigate=(page:string)=>void;
const validPages=['dashboard','dictionary','cards','grammar','chat','tests','exam','tones','writing','sprint','settings'];
export default function App(){
 const {state,setState,saveError}=useStore();const [page,setPage]=useState(()=>{const hash=location.hash.slice(1);return validPages.includes(hash)?hash:'dashboard';});const [menu,setMenu]=useState(false);const [online,setOnline]=useState(navigator.onLine);const [cached,setCached]=useState(false);
 const go:Navigate=p=>{if(validPages.includes(p)){location.hash=p;setPage(p);setMenu(false);setState(s=>({...s,lastPage:p}));window.scrollTo({top:0,behavior:'instant'});}};
 useEffect(()=>{const hash=()=>{const p=location.hash.slice(1);if(validPages.includes(p)){setPage(p);setMenu(false);}};const net=()=>setOnline(navigator.onLine);const cache=()=>setCached(true);window.addEventListener('hashchange',hash);window.addEventListener('online',net);window.addEventListener('offline',net);window.addEventListener('boya-offline-ready',cache);if('serviceWorker'in navigator)navigator.serviceWorker.ready.then(()=>setCached(true));return()=>{window.removeEventListener('hashchange',hash);window.removeEventListener('online',net);window.removeEventListener('offline',net);window.removeEventListener('boya-offline-ready',cache);};},[]);
 const title=navigation.flatMap(g=>[...g.items]).find(i=>i[0]===page)?.[1]??'Настройки';
 return <div className="app-shell"><a className="skip" href="#main">К содержимому</a>{menu&&<div className="nav-overlay" onClick={()=>setMenu(false)}/>}
 <aside className={`sidebar ${menu?'open':''}`} aria-label="Основная навигация"><button className="brand" onClick={()=>go('dashboard')}><span className="brand-mark">博</span><span>Boya<span className="brand-sub">EXAM PREP</span></span></button><button className="mobile-close icon-btn" aria-label="Закрыть меню" onClick={()=>setMenu(false)}><X/></button>
 <button className="course-switch" onClick={()=>go('settings')}><span className="course-icon"><BookOpen size={18}/></span><span><strong>Elementary Starter I</strong><small>Третье издание · SWUFE</small></span><ChevronDown size={15}/></button>
 <nav>{navigation.map(group=><div className="nav-group" key={group.group}><div className="nav-label">{group.group}</div>{group.items.map(([id,label,Icon])=><button className={`nav-item ${page===id?'active':''}`} key={id} onClick={()=>go(id)} aria-current={page===id?'page':undefined}><Icon size={19}/><span>{label}</span>{id==='sprint'&&<span className="new-badge">GO</span>}</button>)}</div>)}</nav>
 <div className="sidebar-bottom"><div className="study-note"><span className="note-hanzi">学而时习之</span><small>Учись и время от времени<br/>повторяй изученное.</small></div><button className={`nav-item ${page==='settings'?'active':''}`} onClick={()=>go('settings')}><Settings size={19}/>Настройки</button><div className="profile"><div className="profile-avatar">我</div><div><strong>Моё пространство</strong><small>Chengdu, SWUFE</small></div><span className="local-dot" title="Прогресс хранится на устройстве"/></div></div>
 </aside>
 <div className="main-shell"><header className="topbar"><div className="topbar-left"><button className="icon-btn mobile-menu" aria-label="Открыть меню" onClick={()=>setMenu(true)}><Menu/></button><PanelLeftClose className="desktop-panel" size={18}/><span className="breadcrumb">Моё обучение <span>/</span> <strong>{title}</strong></span></div><div className="top-actions"><span className="offline-status">{!online?<WifiOff size={15}/>:<CheckCircle2 size={15}/>}<span>{!online?'Офлайн':cached?'Доступно офлайн':'Локальное приложение'}</span></span><button className="icon-btn" aria-label="Переключить тему" onClick={()=>setState(s=>({...s,settings:{...s.settings,theme:s.settings.theme==='light'?'dark':'light'}}))}>{state.settings.theme==='light'?<Moon size={18}/>:<Sun size={18}/>}</button></div></header>
 {saveError&&<div role="alert" className="save-error">{saveError}</div>}
 <main id="main" tabIndex={-1} key={page}><Suspense fallback={<div className="panel" role="status">Загружаем раздел…</div>}>
 {page==='dashboard'&&<Dashboard go={go}/>}{page==='dictionary'&&<Dictionary go={go}/>}{page==='cards'&&<Flashcards/>}{page==='grammar'&&<Grammar/>}{page==='chat'&&<Conversations/>}{(page==='tests'||page==='exam')&&<Assessment exam={page==='exam'}/>}{page==='tones'&&<Pronunciation/>}{page==='writing'&&<Writing/>}{page==='sprint'&&<Sprint go={go}/>}{page==='settings'&&<SettingsPage/>}
 </Suspense></main><footer className="app-footer"><span>Boya Exam Prep</span><span>一点一滴，每天进步。 <span className="footer-translation">Шаг за шагом, каждый день.</span></span></footer></div></div>;
}
