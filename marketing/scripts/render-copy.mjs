import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const content = JSON.parse(await readFile(path.join(root, 'copy/content.json'), 'utf8'));
for (const [locale, title] of Object.entries({ ru: '20 публикаций на русском', en: '20 English posts', zh: '20 篇中文推广文案' })) {
  const intro = {
    ru: 'Готовые тексты для собственных каналов. Для сообществ сначала проверьте разрешение на самопродвижение. Ссылки разрешено удалять там, где правила запрещают их публикацию; связь с проектом необходимо раскрывать. Каждый текст представляет отдельную публикацию, а не автоматическую рассылку.',
    en: 'Ready-to-edit posts for owned channels. For communities, check self-promotion rules first. Remove outbound links where required and disclose your connection to the project. These are separate editorial posts, not a bulk messaging sequence.',
    zh: '以下文案适用于项目自有账号。发布到其他社区前，请先核实自我推广规则，并说明自己与项目的关系。若平台不允许外链，请删除链接。请勿批量发送私信或重复刷屏。',
  }[locale];
  const posts = content.posts[locale].map(post => `## ${post.id}. ${post.title}\n\n${post.body}\n\n${post.cta}\n\n${content.url}#${post.route}\n`).join('\n');
  await writeFile(path.join(root, `copy/posts-${locale}.md`), `# ${title}\n\n${intro}\n\n${posts}`);
}
const scripts = content.videos.map(video => {
  const lesson = `**Мини-урок:** ${video.chinese} · ${video.pinyin}\n\n**RU:** ${video.ru}\n\n**EN:** ${video.en}\n\n**Точность:** ${video.note}`;
  const scenes = video.scenes.map(scene => `| ${scene.time} | ${scene.visual.replaceAll('|', '\\|')} | ${scene.screen.replaceAll('|', '\\|')} | ${scene.voice.replaceAll('|', '\\|')} |`).join('\n');
  return `## V${String(video.id).padStart(2, '0')}. ${video.title}\n\n${lesson}\n\n| Время | Кадр / действие | Текст на экране | Озвучка RU |\n| --- | --- | --- | --- |\n${scenes}\n\n**Материалы:** ${video.assets.join('; ')}.\n\n**CTA и ссылка:** ${video.cta} ${content.url}#${video.route}\n\n**Caption:** ${video.caption}\n`;
}).join('\n');
await writeFile(path.join(root, 'copy/vertical-video-scripts.md'), `# 30 сценариев вертикальных роликов\n\nФормат: 1080×1920, 9:16, 30 секунд, субтитры обязательны. Сценарии являются монтажными заданиями, а не заявлением о наличии 30 готовых видеороликов. Снимайте интерфейс текущей версии с новым демонстрационным профилем. Нижние 320 px и правые 120 px не занимайте ключевым текстом: интерфейс соцсетей может его закрыть. Китайская строка, pinyin и перевод остаются раздельными. При размещении в сообществе сначала проверьте его правила. Ссылку выносите в разрешённое платформой поле.\n\nОзвучка ниже написана на русском. Для английского и китайского монтажа используйте соответствующие переводы мини-урока и адаптированные публикации. Показ приложения должен совпадать с его реальным поведением. Записи не должны содержать личный прогресс, уведомления или имена пользователей. Для звука используйте собственную запись с разрешением диктора; наличие системного голоса в приложении не означает разрешения распространять его запись в рекламе.\n\n${scripts}`);
console.log('Rendered 60 posts and 30 video scripts from marketing/copy/content.json.');
