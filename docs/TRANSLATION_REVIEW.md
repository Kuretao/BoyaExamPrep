# Translation review — HanziSprint

Review date: 2026-12-05, Asia/Shanghai. This is a separate AI bilingual editorial pass over the translation generator's output. It is **not** an independent review by a human Mandarin teacher or by native speakers of all seven languages. Complete catalog coverage and passing token checks do not establish translation quality.

## Reviewed sources and reproducible sample

Sources: `src/data/vocabulary-data.json`, `grammar-data.json`, `dialogue-packs.json`, `extra-questions.json`; generated catalogs: `src/i18n/content/en.json` and `zh.json`. Exact overrides are in `src/i18n/review-corrections.json`. Source keys are the original Russian strings; translated values are replacements, not search-and-replace fragments. Source Chinese sentences, answer keys and pinyin fields were not edited in this task.

| Area | Selection | Editorial work |
| --- | --- | --- |
| Vocabulary | Every fifth row, starting with row 1: 87 of 434 words | Compared English glosses and example translations with the Chinese headword and sentence. Checked the same Chinese glosses; authored 87 short Chinese definitions. Two additional function-word definitions preserve 的 and 太…了. |
| Grammar | All cards g01–g38 | Read English titles, formulas, main explanations, common mistakes, incorrect-example explanations and 76 example translations. Read all Chinese main explanations/formulas and incorrect-example explanations. Authored 38 Chinese incorrect-example explanations and clarified one main explanation. |
| Dialogue metadata | All 47 packs | Read English titles/descriptions and replaced material errors; authored all 47 Chinese title/description pairs. |
| Dialogue turns | Packs at zero-based indices 0, 2, …, 38; first two turns in each | Compared 40 English translations and Chinese renderings with the original Chinese context, across 20 situations. Additional early-pack turns were reviewed when context errors were encountered. |
| Additional quiz items | Every fifth item, starting with item 1: 15 of 71 | Read English prompts and explanations, checked question intent and retained Chinese fragments. |
| Structural checks | Entire EN/ZH catalogs, 2,119 entries each | Checked accidental Cyrillic, missing Chinese fragments from source keys, and preservation of Latin tokens containing pinyin tone marks. Checked all exact-key overrides against generated catalogs. |

Vocabulary IDs are assigned as `w${rowIndex + 1}` in `src/data/words.ts`. The exact 87-word sample is:

`w1, w6, w11, w16, w21, w26, w31, w36, w41, w46, w51, w56, w61, w66, w71, w76, w81, w86, w91, w96, w101, w106, w111, w116, w121, w126, w131, w136, w141, w146, w151, w156, w161, w166, w171, w176, w181, w186, w191, w196, w201, w206, w211, w216, w221, w226, w231, w236, w241, w246, w251, w256, w261, w266, w271, w276, w281, w286, w291, w296, w301, w306, w311, w316, w321, w326, w331, w336, w341, w346, w351, w356, w361, w366, w371, w376, w381, w386, w391, w396, w401, w406, w411, w416, w421, w426, w431`.

The 20 dialogue contexts are:

`xiaoyu-first-meeting, xiaoyu-birthday, xiaoyu-restaurant, xiaoyu-evening, xiaoyu-morning, xiaoming-new-friend, xiaoming-lunch, xiaoming-after-class, xiaoming-games, xiaoming-home-visit, teacher-self-introduction, teacher-family, teacher-university, teacher-weather, teacher-basic-grammar, driver-address, driver-route, driver-stop, driver-small-talk, driver-lost-bag`.

The 15 quiz IDs are:

`extra-reading-01, extra-reading-06, extra-order-01, extra-order-06, extra-correction-01, extra-correction-06, extra-translation-01, extra-translation-06, extra-listening-01, extra-listening-06, extra-oral-01, extra-oral-06, extra-dialogue-01, extra-dialogue-06, extra-translation-11`.

## Findings and corrections

The review produced **92 English overrides and 222 Chinese overrides**. These include necessary semantic fixes and editorial improvements; the counts are not counts of distinct serious defects. Several Russian source strings are shared between activities, so one override can fix more than one occurrence.

| Original meaning or context | Defect found | Correction |
| --- | --- | --- |
| 现在八点半, “Сейчас половина девятого” | English said half past nine | Half past eight, 8:30 |
| 我们九点半上课, “в половине десятого” | English said half past ten | Half past nine, 9:30 |
| 你会用筷子吗 | “use sticks” | “Can you use chopsticks?” |
| 我忘记带词典了 | “forgot to borrow the dictionary” | “I forgot to bring my dictionary.” |
| 你考得怎么样 | “How did you pass the exam?” presumed a pass | “How did your exam go?” |
| 一件/这件衣服 | Several example translations changed a single item into plural clothes | Singular “item of clothing” where the Chinese specifies one |
| 下课 / university course context | Russian “пара” became “couple” | Class; “Lunch between classes”; first afternoon class |
| Dormitory / university building | “hostel” and “hull” | Dormitory; university building |
| Sentence construction | “make suggestions” | Make sentences |
| 得, duration and 了 correction explanations | Literal technical translations obscured the explanation | Direct descriptions of verb position, duration, result and completion |
| Chinese 踢足球 gloss | Backtranslation said rugby | 足球运动 |
| Chinese 白酒 gloss | Nonsensical translation of English “distilled spirit” | A Chinese distilled liquor category |
| Chinese 来 / 香蕉 glosses | “future / invite the speaker”; “banana head” | Motion toward the speaker; a banana fruit definition |
| Chinese dialogue titles | 小雨 became 小玉; class pairs became married couples | Original character name 小雨 and correct university context |
| Chinese source-key fragments | Headword fallback omitted 的 and 了 from two glosses | Explicit definitions retaining 谁的 and 太……了 |
| Chinese g31 explanation | “一般疑问句” could be read as the technical term for a yes/no question | “带有这些疑问词的问句一般不再加吗” |

The generator owner applied the English corrections before translating affected strings into the additional locales. Chinese corrections were applied directly. For vocabulary outside the authored definition sample, the Chinese catalog uses original Chinese headwords as a safe immersion baseline instead of accepting unreliable backtranslations. This is accurate labeling but is not a full monolingual learner's dictionary.

The English and Chinese structural scans found no accidental Russian text or lost pinyin tone-mark tokens. An early Chinese snapshot contained 272 strings with a visible `▁` model-token artifact; the generation pipeline removed these. Two missing Chinese-fragment cases caused by headword fallback were identified and corrected. The final full EN/ZH scan confirmed all 92 + 222 overrides applied, zero missing source-key Chinese fragments, zero accidental Cyrillic and zero `▁` artifacts.

Chinese examples reused from the authored data were intact. In the 87-word sample, 84 Chinese translation values exactly matched the word's original example. Three shared Russian keys resolve to an equivalent authored Chinese phrasing: w71 uses 你有没有时间 instead of 你有时间吗; w111 uses 妈妈在做饭呢 instead of 妈妈正在做饭; w181 uses a different weekend-plans question. The exercise's source Chinese and pinyin remain separate and unchanged.

## Cross-locale handoff

An additional Spanish spot-check identified semantic problems that were sent to the separate ES/KO/VI/TH reviewer for direct correction: 每天 as “all day” instead of “every day”; an untranslated 国家 gloss; 下雪 and 量 with incorrect Spanish infinitive renderings; “past tense” as “pasado intenso”; 桌子上 as “en la tabla”; 让 “ask somebody to do something” as preguntar instead of pedir; and several false-friend errors in grammar titles or examples. That review owns `src/i18n/review-extra-corrections.json`; this report does not claim its work as completed or independently rechecked.

## Expanded Korean review

After the initial sample exposed serious short-word and technical-term errors in the machine translation, the integration owner requested a complete Korean lexical and grammar pass. `src/i18n/review-vocabulary-ko.json` contains **622 directly authored RU-source-key → Korean overrides**:

- **All 434 vocabulary rows, w1–w434:** 433 distinct Russian gloss keys. 哪里 and 哪儿 share the same Russian source key and correctly receive the same Korean meaning. Every definition was written using the Chinese headword, its Chinese example, and the corrected English meaning. The file is aligned against all 434 source rows, not a sample.
- **All 38 grammar cards, g01–g38:** 38 titles, 38 main explanations, 38 common-mistake notes, 37 translated formulas, and 38 explanations of corrected sentences: **189 fields**. The g02 formula `A + 是 + B; A + 不是 + B` contains no Russian and remains unchanged, so it needs no catalog override.

The Korean pass distinguishes learned skill, situational ability and permission; time of day from duration; experience from completion; positive/negative events from grammatical tense; count words from ordinary nouns; and asking somebody to act from asking a question. Technical terms consistently use 주어 (subject), 술어 (predicate), 목적어 (object), 형용사 (adjective), 양사 (measure word) and 결과보어 (result complement).

Examples of removed defects include “subject” translated as 제목 (title), “adjective/property” translated as 주사 (injection), “duration” translated as 내구 (durability), mixed English words inside formulas, and a 因为/所以 correction that lost the negation in “not going to the park.” Korean definitions retain culturally specific distinctions: 哥哥 means 형/오빠, 姐姐 means 누나/언니, 斤 explicitly specifies 500 g in mainland China, 白酒 is a Chinese distilled liquor, and 踢足球 is soccer rather than rugby.

Validation confirmed all 622 source keys exist in the English catalog, all vocabulary and grammar fields listed above are covered, all Chinese fragments from the source keys remain present, pinyin tokens with tone marks are preserved, and no Cyrillic remains in these Korean values. The full Korean map takes precedence over the earlier sample corrections when catalogs are assembled. After integration, all 622 overrides were verified against the generated 2,119-key Korean catalog; the full catalog had zero missing source-key Chinese fragments, zero Cyrillic and zero `▁` artifacts. This expanded pass does **not** claim a complete rewrite of Korean example translations, dialogue turns or the 114 grammar exercises.

## Full Chinese interface pass

The final UI review covered all **589 extracted interface strings** using the original Russian and manually edited English catalog. `src/i18n/ui/zh.json` now supplies **593 reviewed entries**: the complete 589-key interface plus four existing auxiliary keys. All 60 previously correct manual entries were retained. The generated catalog and extraction source were not changed.

This pass corrected grammar/lesson terminology, stroke and tone terminology, progress and assessment messages, settings, import errors, sharing, support and privacy text. It replaced such false friends as “Chinese group” for Chinese sentence structure, “lessons learned” for a lesson topic, “quick citation” for a quick reference, “stroke” rendered as a medical condition, and “free speech” rendered as freedom of expression. Privacy text preserves consent gating, device-local learning data, approximate visitor counts, lack of automatic pronunciation assessment, disabled payments, and the distinction between payment-link clicks and confirmed donations. Product and provider names, CSV/JSON field identifiers, Chinese examples, pinyin and dynamic placeholders remain intact.

Validation found complete coverage of both the English UI and generated Chinese UI key sets, preserved placeholders/Chinese fragments/pinyin, and no Cyrillic or model-token artifacts. This is an AI editorial pass; it is not native-speaker certification.

## Limits and release wording

- This is a deterministic sample plus full grammar/metadata review, not an exhaustive editorial review of every educational string. The 114 grammar exercise prompts were curated by the translation author; this independent pass did not reread every one of them.
- Most full dialogue turns, most vocabulary example translations outside the sample, and most additional quiz items remain outside this pass.
- The Chinese headword baseline supports immersion but offers less explanation than the 89 authored definitions. Do not advertise a complete Chinese learner's dictionary.
- Pinyin preservation checks detect changed or missing marked tokens, not every possible underlying pronunciation or tone-sandhi error. Device speech synthesis was outside this task.
- Source-key Chinese-token preservation is a structural check. It cannot prove that the surrounding explanation is correct. Awkward prose can remain even when all tokens survive.
- Korean vocabulary and grammar explanations received the complete authored pass above; other Korean text and Vietnamese, Thai and Spanish rely on their separately documented reviews. Native-speaker editorial assessment is still needed before an unqualified language-quality claim. No human-teacher approval or certified translation is implied.
- Public wording should describe original practice materials with AI-assisted translations, with further editorial improvement ongoing. Do not claim official Boya exercises, exact examination equivalence, flawless translations or independent professional certification.

The final app's automated coverage, route, interaction and deployment checks are maintained by the integrating agent; they are separate evidence from this linguistic review.
