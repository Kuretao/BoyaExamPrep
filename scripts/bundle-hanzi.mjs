import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const bundle=Object.fromEntries(readdirSync('public/hanzi').filter(name=>name.endsWith('.json')).sort().map(name=>[name.slice(0,-5),JSON.parse(readFileSync(`public/hanzi/${name}`,'utf8'))]));
writeFileSync('public/hanzi-data.json',JSON.stringify(bundle));
console.log(`Bundled ${Object.keys(bundle).length} characters into one offline resource.`);
