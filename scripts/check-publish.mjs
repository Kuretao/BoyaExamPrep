import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

// Inspect source and the deployable directory without printing matched secrets.
const excluded=new Set(['.git','node_modules','.local-certs','.wrangler','.vercel','.netlify','playwright-report','test-results']);
const patterns=[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/\b(?:ghp|gho|ghu|ghs|github_pat)_[A-Za-z0-9_]{20,}\b/,/\bAKIA[0-9A-Z]{16}\b/,/\/Users\/[A-Za-z0-9._-]+\//];
const issues=[];let count=0;
function walk(dir){for(const entry of readdirSync(dir,{withFileTypes:true})){if(excluded.has(entry.name))continue;const path=join(dir,entry.name);if(entry.isDirectory()){walk(path);continue;}if(!entry.isFile()||/\.(png|jpg|jpeg|webp|gif|mp4|webm|zip|tsbuildinfo)$/.test(path))continue;if(/^\.env(?:\.|$)/.test(entry.name)||/\.(pem|key|p12|pfx)$/.test(entry.name)){issues.push(relative('.',path));continue;}if(statSync(path).size>5*1024*1024)continue;count++;if(patterns.some(pattern=>pattern.test(readFileSync(path,'utf8'))))issues.push(relative('.',path));}}
walk('.');
if(existsSync('dist/.local-certs'))issues.push('dist/.local-certs');
if(issues.length){console.error('Publication check failed. Review files:',[...new Set(issues)].join(', '));process.exitCode=1;}
else console.log(`Publication check passed: ${count} text files; no detected private keys, known token formats or personal filesystem paths. This is a targeted scan, not a guarantee against every secret format.`);
