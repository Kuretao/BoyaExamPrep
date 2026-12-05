// Public verification tokens only; never passwords or access tokens.
import {readFileSync,writeFileSync} from 'node:fs';
const [provider,token]=process.argv.slice(2);const names={google:'google-site-verification',bing:'msvalidate.01'};
if(!names[provider]||!token||!(/^[a-zA-Z0-9_-]{10,150}$/).test(token))throw Error('Usage: node scripts/configure-search-verification.mjs google|bing PUBLIC_META_CONTENT');
const path='index.html';let html=readFileSync(path,'utf8');const name=names[provider];const tag=`<meta name="${name}" content="${token}"/>`;
html=html.replace(new RegExp(`<meta name="${name}"[^>]*>`,'g'),'');html=html.replace('</head>',tag+'</head>');writeFileSync(path,html);
console.log('Added public '+provider+' verification tag. Build and deploy, then click Verify in the provider dashboard.');
