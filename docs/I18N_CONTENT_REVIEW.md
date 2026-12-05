# Translation provenance and review

Date: 2026-12-05. The source of truth remains the original Russian educational
data in `src/data`. Translations are presentation dictionaries; they do not
replace Chinese exercise text, canonical answer keys, pinyin, IDs or saved
progress. The content extractor records 2,119 unique Russian strings, including
templates whose arguments are `{0}`, `{1}`, and so on. The initial UI inventory
contains 589 strings and templates.

## What was translated

The content dictionaries cover vocabulary meanings and example translations,
grammar titles, formulas, explanations, mistakes, examples and exercise
instructions, dialogue labels and turns, character roles, lesson themes,
reading/listening instructions, explanations and answer options. Strings
generated from data use translated templates and translated display arguments.
Chinese passages and their answer semantics stay in the original data.

Russian remains the authored source. English, simplified Chinese, Korean,
Vietnamese, Thai and Spanish have separate dictionaries under
`src/i18n/content`. Interface dictionaries are separate from content. Runtime
translation uses bundled assets and needs no network, account, API key or paid
translation service.

## Method and limits

An offline CTranslate2/SentencePiece pipeline produced initial translation
drafts. English was the pivot for the other five languages. Models were
downloaded separately; no application content or user data was submitted to a
hosted translation API. Model weights, virtual environments and caches are not
part of the application or repository.

The initial draft was not accepted without revision. Review caught and fixed,
among other things, omitted second sentences, a female friend rendered as a
romantic partner, a class rendered as an audience, confusion between 8:30 and
9:30, possession/permission terminology, and an incorrect position of a grammar
particle. Sentence-level processing and strict protected-token checks were
added in response. Review corrections are retained as editable assets, rather
than relying on a future model to reproduce them.

* **English:** all 433 distinct lexical glosses (434 words, with one shared
  Russian gloss) were authored/reviewed directly; all 38 grammar titles,
  formulas, main explanations and common-mistake notes and all 114 exercise
  prompts/explanations received explicit linguistic correction. A separate
  agent reviewed additional dialogue, vocabulary-example and grammar contexts
  and supplied 92 corrections. All 589 initial interface strings received a
  separate editorial pass.
* **Chinese:** every vocabulary gloss starts from the exact original Chinese
  headword, providing a safe immersion display. Authored monolingual
  definitions replace this baseline for reviewed function words and sampled
  lexical senses. No generated English-to-Chinese lexical backtranslation is
  used as a word definition. Example and dialogue translations reuse the
  corresponding original Chinese sentence. Main grammar explanations were
  authored directly; a separate review supplied definitions, all 38 incorrect
  example explanations and the 47 dialogue titles/descriptions.
* **Spanish:** all 433 distinct lexical glosses were inspected, with corrections
  for wrong senses, missing verbs, grammatical terminology and awkward
  infinitives. A separate review supplied 113 exact-key corrections covering
  grammar, vocabulary and exercise prompts. Longer prose remains only partly
  reviewed.
* **Korean, Vietnamese and Thai:** all 433 distinct lexical glosses, covering
  all 434 words, were subsequently authored from the Chinese headword and
  source context. All 38 grammar titles, main explanations, common-mistake
  notes and the 37 formulas containing translatable text were also authored
  again. All three additionally have all 38 explanations of incorrect
  examples rewritten. Earlier independent samples also corrected 15 exercise
  prompts and seven shared exercise templates per language. These full later
  lexical and grammar edits take precedence over the earlier samples.

A final interface pass rewrote all 589 canonical Korean and Thai UI strings
from the edited English interface, preserving the 60 existing core overrides
for each language. This covers navigation, exercise instructions, voices,
privacy, voluntary support, import/export and error messages. Four additional
pre-existing UI keys per language were retained, so those runtime override
files contain 593 keys. Source Chinese spans, tone-marked pinyin, numbered
placeholders and the preserved core values were checked after this pass.

These are machine-assisted translations reviewed by coding agents, **not an
independent human teacher or professional translation service**. Coverage and
preserved placeholders do not prove semantic accuracy. Remaining native-speaker
review is particularly important for Korean, Vietnamese and Thai, and for
longer machine-assisted explanations in every secondary language. Keep the
original Chinese visible and report disputed translations against their
canonical source string. A public release must describe this review level
honestly and must not imply certification or publisher approval.

## Reproducible maintenance

The application does not need these Python tools at runtime. For maintenance,
use an isolated virtual environment with CTranslate2 4.9.2 and SentencePiece
0.2.2. Model downloads are a one-time local preparation step.

```sh
node scripts/i18n-content-extract.mjs /tmp/hanzi-content-source.json
python scripts/i18n-content-translate.py --models /path/to/extracted-models --locale en
python scripts/i18n-content-translate.py --models /path/to/extracted-models --locale zh
```

Repeat the second command with `ko`, `vi`, `th` or `es`. For interface drafts,
pass `--source src/i18n/ui-source.json --output src/i18n/generated-ui` and use
the reviewed English UI catalog as the English pivot. Do not overwrite reviewed
UI overrides with raw drafts. Existing translations are retained; when a pivot
translation changes, remove only the affected keys from secondary draft
catalogs and regenerate them before reapplying review corrections.

The builder preserves Chinese spans, pinyin with tone marks, exercise blanks
and numbered placeholders. Failed placeholder reconstruction triggers a
protected-segment fallback or fails the operation; it does not silently publish
a missing answer token. Review maps are loaded in this order:
`scripts/i18n-content-overrides.json`, `src/i18n/review-corrections.json`,
`src/i18n/review-extra-corrections.json`, then the final full
`src/i18n/review-vocabulary-ko.json`, `src/i18n/review-vocabulary-vi.json`,
`scripts/i18n-content-glosses.th.json` and
`scripts/i18n-content-grammar.th.json` for their respective languages. Later
maps win on overlapping keys. Exact Chinese lexical baselines and reviewed
English/Spanish glosses are versioned separately.

To reapply all existing editorial corrections without models, dependencies or
network access, run:

```sh
python3 scripts/i18n-content-apply-reviews.py
node scripts/validate-launch.mjs
```

The review applicator also mirrors the separately maintained UI overrides into
the generated interface catalogs. It never changes source data, identifiers,
answer keys or the separately maintained UI override files.

## Final structural verification

All six content dictionaries contain exactly the 2,119 canonical source keys;
all six generated interface dictionaries contain exactly the 589 UI source
keys. Verification checks nonempty translations, exact numbered-placeholder
multiplicity, retention of every Chinese span from the source, retention of the
character-layout symbols ⿰/⿱/⿴, absence of Cyrillic leakage or model/protection
artifacts, and equality to the final merged review maps. The final check found
zero failures. These checks assess coverage and protected syntax, not full
native-speaker semantic quality. See `I18N_COVERAGE.json` for the recorded
inventory and review counts.

## Model and software attribution

* [Argos Translate](https://github.com/argosopentech/argos-translate) supplies the
  offline package format; the project is MIT licensed.
* The [Argos package index](https://github.com/argosopentech/argospm-index)
  identifies `translate-ru_en` 1.9, `translate-en_zh` 1.9,
  `translate-en_ko` 1.1, `translate-en_vi` 1.9, `translate-en_th` 1.9 and
  `translate-en_es` 1.0. The index's MIT/CC0 license is not treated as a blanket
  license for every model or training corpus.
* [CTranslate2](https://github.com/OpenNMT/CTranslate2) performs local inference;
  [SentencePiece](https://github.com/google/sentencepiece) provides tokenization.
* The Chinese, Vietnamese and Thai package README files identify their original
  OPUS-MT models as CC BY 4.0 and credit Jörg Tiedemann and Santhosh Thottingal,
  “OPUS-MT — Building open translation services for the World”, EAMT 2020.
* The Russian, Korean and Spanish package README files credit corpora compiled
  by [OPUS](https://opus.nlpl.eu/), including
  [OpenSubtitles](https://www.opensubtitles.org/),
  [ParaCrawl](https://paracrawl.eu/), Wiktionary/Wiktextract, WikiMatrix,
  CCAligned or UN corpora as applicable. Their individual model/training-data
  notices remain in the downloaded packages. We do not redistribute those
  corpora, pretrained weights or sentence-splitting models.

The translated educational text derives from this project's original thematic
material. Translation does not turn the product into an official Boya resource
or establish a university affiliation.
