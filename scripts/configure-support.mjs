import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs';
import {basename,extname} from 'node:path';
// Copies explicitly supplied, permission-cleared assets; NEVER enables payments.
const args=Object.fromEntries(process.argv.slice(2).reduce((pairs,value,index,all)=>value.startsWith('--')?[...pairs,[value.slice(2),all[index+1]]]:pairs,[]));
const allowed=new Set(['wechat','alipay','boosty']);
if(!allowed.has(args.provider)||(!args.qr&&!args.url)||args.qr&&!args.permission)throw Error('Use --provider wechat|alipay|boosty --qr /path/code.png --permission "rights / provider authorization reference", or --url https://…');
const config=JSON.parse(readFileSync('public/config/services.json','utf8'));const provider=config.support.providers.find(p=>p.id===args.provider);
if(args.url){const url=new URL(args.url);if(url.protocol!=='https:'||url.username||url.password)throw Error('HTTPS public provider URL required');provider.url=url.href;}
if(args.qr){const file=readFileSync(args.qr);const extension=extname(args.qr).toLowerCase();const png=extension==='.png'&&file.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));const jpeg=/^\.jpe?g$/.test(extension)&&file[0]===255&&file[1]===216;const webp=extension==='.webp'&&file.toString('ascii',0,4)==='RIFF'&&file.toString('ascii',8,12)==='WEBP';if(file.length>2*1024*1024||!png&&!jpeg&&!webp)throw Error('A valid PNG, JPEG or WebP smaller than 2 MB is required');mkdirSync('public/payments',{recursive:true});const target=`payments/${args.provider}${extension}`;copyFileSync(args.qr,`public/${target}`);provider.qr=target;provider.qrPermission=args.permission;}
provider.enabled=false;provider.providerApproved=false;config.support.enabled=false;config.support.legalReview.approved=false;writeFileSync('public/config/services.json',JSON.stringify(config,null,2)+'\n');console.log(`Updated ${args.provider}. Payments remain DISABLED. Review the URL/QR contents and permissions before publication.`);
