import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { pinyin } from 'pinyin-pro';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(await readFile(path.join(root, 'copy/content.json'), 'utf8'));
const routes = new Set(['dashboard', 'dictionary', 'cards', 'grammar', 'chat', 'tests', 'exam', 'tones', 'writing', 'sprint', 'settings']);
const squash = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
assert.equal(data.url, 'https://kuretao.github.io/BoyaExamPrep/');
for (const locale of ['ru', 'en', 'zh']) {
  const posts = data.posts[locale];
  assert.equal(posts.length, 20, `${locale}: expected 20 posts`);
  assert.equal(new Set(posts.map(post => post.body)).size, 20, `${locale}: duplicate body`);
  posts.forEach((post, index) => {
    assert.equal(post.id, index + 1);
    assert.ok(post.title.length > 3 && post.body.length > 90 && post.cta.length > 10, `${locale} ${post.id}: unfinished copy`);
    assert.ok(/[\u3400-\u9fff]/.test(post.body), `${locale} ${post.id}: Chinese mini lesson missing`);
    assert.ok(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(post.body), `${locale} ${post.id}: tone-marked pinyin missing`);
    assert.ok(routes.has(post.route), `${locale} ${post.id}: unknown route`);
  });
  const rendered = await readFile(path.join(root, `copy/posts-${locale}.md`), 'utf8');
  assert.equal((rendered.match(/^## \d+\./gm) || []).length, 20, `${locale}: rendered post count`);
}
assert.equal(data.videos.length, 30);
assert.equal(new Set(data.videos.map(video => video.title)).size, 30);
assert.equal(new Set(data.videos.map(video => video.chinese)).size, 30);
const warnings = [];
for (const [index, video] of data.videos.entries()) {
  assert.equal(video.id, index + 1);
  assert.equal(video.scenes.length, 5);
  assert.deepEqual(video.scenes.map(scene => scene.time), ['00:00–00:03', '00:03–00:09', '00:09–00:18', '00:18–00:25', '00:25–00:30']);
  assert.ok(video.note && video.ru && video.en && video.assets.length >= 2);
  assert.ok(routes.has(video.route));
  for (const scene of video.scenes) assert.ok(scene.visual && scene.screen && scene.voice);
  let expected = squash(pinyin(video.chinese, { toneType: 'none', nonZh: 'removed' }));
  const actual = squash(video.pinyin);
  // 哪儿 is written as one erhua syllable in our teaching captions.
  if (video.chinese.includes('哪儿')) expected = expected.replace('naer', 'nar');
  // 谁 has the accepted readings shéi and shuí; this is documented in V19.
  if (video.chinese.includes('谁')) expected = expected.replace('shui', 'shei');
  if (expected !== actual) warnings.push(`V${video.id}: pinyin syllables need review (library ${expected}; copy ${actual})`);
}
assert.equal((await readFile(path.join(root, 'copy/vertical-video-scripts.md'), 'utf8')).match(/^## V\d+\./gm).length, 30);
assert.ok(!/\bTODO\b|\bFIXME\b|\[insert|\{your/i.test(JSON.stringify(data)), 'Unfinished placeholder found');
console.log('Marketing copy: 20 RU + 20 EN + 20 ZH posts, 30 timed video scripts; structure and pinyin syllables checked.');
if (warnings.length) {
  for (const warning of warnings) console.warn(warning);
  process.exitCode = 1;
} else {
  console.log('Pinyin syllable check: no mismatches. Tone sandhi, meanings and editorial quality require the documented language review.');
}
