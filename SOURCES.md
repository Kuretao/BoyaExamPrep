# Источники и происхождение материалов

Проверено 4 декабря 2026 года. Ссылки служат для справки; во время обучения приложение не загружает из них обязательные данные.

## Учебник

**博雅汉语·初级起步篇Ⅰ（第三版） / Boya Chinese Elementary Starter I, Third Edition**, 北京大学出版社 / Peking University Press, 2023, ISBN **9787301344965**.

- [爱教材: карточка издания и оглавление](https://www.aijiaocai.com/textbook/details?textbook_id=9218449) — проверены название, ISBN, издательство, дата издания и заголовки всех 30 уроков. Эти заголовки находятся в `src/data/lessons.ts`.
- [Карточка книги в магазине Youzan](https://detail.youzan.com/show/goods?alias=3f5albd36bysvps&from_source=gbox_seo) — дополнительная сверка третьего издания.

Проверенное оглавление позволяет установить темы, но не полный состав словаря, упражнения и порядок грамматических конструкций внутри уроков. Доступного подтверждённого полного списка этих материалов третьего издания не получено. Материалы второго издания не использованы как доказательство содержания третьего.

Все 434 словарные статьи с русскими переводами и примерами, 38 грамматических тем, 47 диалогов и банк упражнений составлены самостоятельно. Диалоги учебника не перепечатаны. `studyLesson` — тематическое размещение автора приложения; `lesson: null` означает отсутствие подтверждённого соответствия конкретному уроку. Значение `source: original-thematic` сохранено в учебных сущностях.

Официальная программа первого семестра и формат экзамена SWUFE не получены. Семь экзаменационных разделов, пять вариантов, подборка заданий и оценивание — тренировочная структура приложения.

## Написание иероглифов

- [Hanzi Writer](https://hanziwriter.org/docs.html), [исходный код](https://github.com/chanind/hanzi-writer) — анимация и интерактивная проверка черт, лицензия MIT.
- [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) — геометрия черт. В `public/hanzi/` включены только 474 иероглифа базового словаря. В процессе сборки данные берутся из установленного npm-пакета; загрузки с CDN во время занятия нет.
- [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) — исходные данные ключей и IDS-компонентов (`dictionary.txt`), из которых получен `src/data/characters.json`. Чертёжные данные проекта восходят к шрифтам Arphic. Собственные русские значения слов не взяты из этого английского словаря.

Тексты лицензий доступны локально:

- [HanziWriter-MIT.txt](public/licenses/HanziWriter-MIT.txt).
- [ARPHICPL.TXT](public/licenses/ARPHICPL.TXT) — лицензия исходной графики Arphic.
- [MakeMeAHanzi-COPYING.txt](public/licenses/MakeMeAHanzi-COPYING.txt) — распределение лицензий данных.
- [MakeMeAHanzi-LGPL.txt](public/licenses/MakeMeAHanzi-LGPL.txt) — LGPLv3 для словарных данных Make Me a Hanzi. Модификация в этом проекте: выборка используемых знаков и сохранение полей ключа, разложения и количества черт. Редактируемая выборка включена в исходный проект.

## Технологии и технические справочники

- [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/), [Lucide](https://lucide.dev/) — интерфейс и сборка.
- [Vite PWA: static assets](https://vite-pwa-org.netlify.app/guide/static-assets.html) — предварительное кэширование локальных материалов.
- [MDN: Secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts) и [Chromium Service Worker FAQ](https://www.chromium.org/blink/serviceworker/service-worker-faq/) — ограничения HTTP, localhost и HTTPS.
- [Apple: доверие установленным вручную сертификатам](https://support.apple.com/en-us/102390) — необязательная локальная установка на iOS.
- [pinyin-pro](https://github.com/zh-lx/pinyin-pro) — дополнительный машинный аудит транскрипции при разработке. Результаты не считаются эталоном: инструмент ошибается с многозначными знаками и по-разному обрабатывает нейтральный тон.
- [Vitest](https://vitest.dev/) и [Playwright](https://playwright.dev/) — проверки бизнес-логики, браузерных сценариев и офлайн-режима.

Точные установленные версии закреплены в `package-lock.json`. Шрифты системные; изображения аватаров выполнены средствами интерфейса. Платные или закрытые учебные материалы, удалённые AI API и сервисы распознавания речи не используются.
