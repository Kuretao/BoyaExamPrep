/* Optional, consent-only analytics for the static landing and learning guides. */
(()=>{
 const script=document.currentScript;
 const locale=script?.dataset.locale||'en', page=script?.dataset.page||'landing';
 const base=new URL('./',script.src), key='hanzisprint-analytics-consent';
 const privacy=()=>navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true;
 const consent=()=>{try{return localStorage.getItem(key)||'unset';}catch{return 'declined';}};
 const copy={
  ru:['Разрешить минимальную статистику посещений? Учебные ответы не отправляются. Выбор можно изменить в настройках.','Отклонить','Разрешить','Конфиденциальность'],
  en:['Allow minimal visit statistics? Learning answers are never sent. You can change your choice in settings.','Decline','Allow','Privacy'],
  zh:['是否允许收集最少的访问统计？学习答案不会发送。您可以在设置中更改选择。','拒绝','允许','隐私说明'],
  ko:['최소한의 방문 통계를 허용할까요? 학습 답안은 전송하지 않습니다. 설정에서 선택을 변경할 수 있습니다.','거부','허용','개인정보 보호'],
  vi:['Cho phép thống kê lượt truy cập tối thiểu? Câu trả lời học tập không được gửi đi. Bạn có thể đổi lựa chọn trong cài đặt.','Từ chối','Cho phép','Quyền riêng tư'],
  th:['อนุญาตสถิติการเข้าชมเท่าที่จำเป็นไหม? จะไม่ส่งคำตอบของผู้เรียน คุณเปลี่ยนตัวเลือกได้ในการตั้งค่า','ปฏิเสธ','อนุญาต','ความเป็นส่วนตัว'],
  es:['¿Permites estadísticas mínimas de visitas? No se envían respuestas de aprendizaje. Puedes cambiar tu elección en ajustes.','Rechazar','Permitir','Privacidad']
 };
 function source(referrer){try{const host=new URL(referrer).hostname;for(const [name,pattern] of [['google',/(^|\.)google\.[a-z.]+$/],['bing',/(^|\.)bing\.com$/],['baidu',/(^|\.)baidu\.com$/],['duckduckgo',/(^|\.)duckduckgo\.com$/],['reddit',/(^|\.)reddit\.com$/],['youtube',/(^|\.)(youtube\.com|youtu\.be)$/],['bilibili',/(^|\.)bilibili\.com$/],['xiaohongshu',/(^|\.)xiaohongshu\.com$/],['vk',/(^|\.)vk\.com$/],['telegram',/^t\.me$/],['x',/^t\.co$/],['facebook',/(^|\.)facebook\.com$/],['instagram',/(^|\.)instagram\.com$/]])if(pattern.test(host))return name;return host===location.hostname?'internal':'other_referral';}catch{return 'direct';}}
 async function start(){if(privacy())return;const config=await fetch(new URL('config/services.json',base)).then(r=>r.ok?r.json():null).catch(()=>null);const a=config?.analytics;if(!a?.enabled||a.domain!==location.hostname||!/^[a-f0-9-]{36}$/i.test(a.websiteId)||a.scriptUrl!=='https://cloud.umami.is/script.js')return;
  let tracked=false;
  async function track(){if(tracked||privacy()||consent()!=='accepted')return;tracked=true;try{await new Promise((resolve,reject)=>{const s=document.createElement('script');s.id='hanzisprint-analytics';s.src=a.scriptUrl;s.defer=true;s.referrerPolicy='no-referrer';s.dataset.websiteId=a.websiteId;s.dataset.autoTrack='false';s.dataset.doNotTrack='true';s.dataset.excludeSearch='true';s.dataset.excludeHash='true';s.onload=resolve;s.onerror=reject;document.head.append(s);});if(privacy()||consent()!=='accepted')return;let returning=false;try{const prior=Number(localStorage.getItem('hanzisprint-last-visit'));returning=prior>0&&Date.now()-prior>1800000;localStorage.setItem('hanzisprint-last-visit',String(Date.now()));}catch{}await window.umami?.track({website:a.websiteId,hostname:location.hostname,language:locale,screen:`${Math.round(screen.width/100)*100}x${Math.round(screen.height/100)*100}`,url:page==='landing'?`/landing/${locale}`:`/learn/${page}/${locale}`,title:'HanziSprint / '+(page==='landing'?'landing':'guide'),referrer:'',data:{section:page==='landing'?'landing':'guide',language:locale,source:source(document.referrer),visit:returning?'returning':'new',...window.hanziCampaign?.data(true)}});}catch{/* The page remains usable when analytics is blocked. */}}
  if(consent()==='accepted'){void track();return;}if(consent()!=='unset')return;
  const words=copy[locale]||copy.en,box=document.createElement('aside');box.className='launch-consent';box.setAttribute('aria-label',words[3]);const text=document.createElement('p');text.textContent=words[0];box.append(text);const actions=document.createElement('div');for(const [value,label] of [['declined',words[1]],['accepted',words[2]]]){const b=document.createElement('button');b.className='button secondary';b.textContent=label;b.onclick=()=>{try{localStorage.setItem(key,value);if(value==='declined'){localStorage.removeItem('hanzisprint-last-visit');window.hanziCampaign?.clear();}}catch{}box.remove();if(value==='accepted')void track();};actions.append(b);}const link=document.createElement('a');link.href=new URL('#privacy',base).href;link.textContent=words[3];link.onclick=()=>{try{localStorage.setItem('hanzisprint-locale',locale);}catch{}};actions.append(link);box.append(actions);document.querySelector('header')?.after(box);
 }
 void start();
})();
