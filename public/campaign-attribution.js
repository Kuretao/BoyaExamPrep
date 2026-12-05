/* Only public campaign codes; no visitor identifiers or arbitrary query values. */
(()=>{
 const key='hanzisprint-campaign',campaign='first1000';
 const sources=new Set(['telegram','reddit','discord','meetup','forum','wechat','douban','tieba','zhihu','bilibili','xiaohongshu','youtube','instagram','tiktok','vk','partner','hellotalk']);
 function valid(v){return !!v&&v.campaign===campaign&&sources.has(v.source)&&['community','video','partner'].includes(v.medium)&&/^(c0[0-9]{2}|c1[0-4][0-9]|c150|v0[1-9]|v1[0-5])$/.test(v.content)&&v.content!=='c000';}
 const query=new URLSearchParams(location.search);
 const incoming={campaign:query.get('utm_campaign'),source:query.get('utm_source'),medium:query.get('utm_medium'),content:query.get('utm_content')};
 let current=valid(incoming)?incoming:null,lastUsed=Date.now();
 function clear(){current=null;try{sessionStorage.removeItem(key);}catch{}}
 function data(allowed){if(!allowed)return {};if(Date.now()-lastUsed>1800000)current=null;lastUsed=Date.now();try{if(!current){const saved=JSON.parse(sessionStorage.getItem(key)||'null');if(valid(saved)&&saved.expires>Date.now())current={campaign:saved.campaign,source:saved.source,medium:saved.medium,content:saved.content};}if(current)sessionStorage.setItem(key,JSON.stringify({...current,expires:Date.now()+30*60*1000}));}catch{}return current?{campaign:current.campaign,campaign_source:current.source,campaign_medium:current.medium,campaign_content:current.content}:{};}
 function decorate(){if(!current)return;document.querySelectorAll('a[href]').forEach(a=>{const url=new URL(a.href,location.href);if(url.origin!==location.origin)return;if(!a.hasAttribute('data-app')&&!url.pathname.includes('/welcome/')&&!url.pathname.includes('/learn/'))return;for(const [name,value] of Object.entries(current))url.searchParams.set('utm_'+name,value);a.href=url.href;});}
 window.hanziCampaign={data,clear,decorate};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',decorate);else decorate();
})();
