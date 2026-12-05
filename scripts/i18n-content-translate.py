#!/usr/bin/env python3
"""Offline translation asset builder; model weights and Python deps stay outside the repo.

Requires ctranslate2 + sentencepiece in a local virtualenv. Download the six
Argos packages listed in docs/I18N_CONTENT_REVIEW.md, then extract them locally.
No text is sent to a translation API. Runtime depends only on generated JSON.
"""
import argparse
import hashlib
import json
import re
import runpy
from pathlib import Path

import ctranslate2
import sentencepiece

parser = argparse.ArgumentParser()
parser.add_argument('--models', type=Path, required=True)
parser.add_argument('--source', type=Path, default=Path('/tmp/hanzi-content-source.json'))
parser.add_argument('--output', type=Path, default=Path('src/i18n/content'))
parser.add_argument('--locale', choices=['en', 'zh', 'ko', 'vi', 'th', 'es'], required=True)
parser.add_argument('--threads', type=int, default=4)
args = parser.parse_args()
language = args.locale
source_data = json.loads(args.source.read_text())
source = list(source_data) if isinstance(source_data, dict) else source_data
model_name = {'en': 'translate-ru_en-1_9', 'zh': 'translate-en_zh-1_9',
              'ko': 'en_ko', 'vi': 'translate-en_vi-1_9',
              'th': 'translate-en_th-1_9', 'es': 'en_es'}[language]
model = args.models / model_name
translator = ctranslate2.Translator(str(model / 'model'), device='cpu', compute_type='int8',
                                   inter_threads=1, intra_threads=args.threads)
tokenizer = sentencepiece.SentencePieceProcessor(model_file=str(model / 'sentencepiece.model'))
args.output.mkdir(parents=True, exist_ok=True)
target = args.output / (language + '.json')
current = json.loads(target.read_text()) if target.exists() else {}
review_loader = runpy.run_path('scripts/i18n-content-apply-reviews.py')
overrides = review_loader['load_review_maps']()
lexical = json.loads(Path('scripts/i18n-content-glosses.en.json').read_text())
if language == 'en':
    current.update({key: value for key, value in lexical.items() if key in source})
if language == 'zh':
    zh_lexical = json.loads(Path('scripts/i18n-content-glosses.zh.json').read_text())
    current.update({key: value for key, value in zh_lexical.items() if key in source})
current.update({key: value for key, value in overrides.get(language, {}).items() if key in source})
english = json.loads((args.output / 'en.json').read_text()) if language != 'en' else None

# Restore protected Chinese examples, pinyin syllables, and template arguments
# exactly. Their presence and multiplicity are checked before saving.
pinyin_letters = 'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛÜ'
protected = re.compile(r'\{\d+\}|[\u3400-\u9fff]+|[，。？！、；：「」『』（）《》…⿰⿱⿴→]|[A-Za-z]*[' + pinyin_letters +
                       r'][A-Za-z' + pinyin_letters + r']*|\b(?:SWUFE|HSK|PWA|JSON|URL|Boya|WeChat)\b|_{2,}')

def translate_raw(items):
    if not items:
        return []
    # Sentence-level OPUS models may omit the second sentence if fed an entire
    # paragraph. Keep an explicit sentence-to-input map and reassemble all of it.
    groups = [re.split(r'(?<=[.!?])\s+', item) for item in items]
    flat = [part for group in groups for part in group]
    tokens = [tokenizer.encode(item, out_type=str) for item in flat]
    results = translator.translate_batch(tokens, beam_size=4, max_batch_size=16,
                                         max_input_length=1024, max_decoding_length=512)
    translated = iter(tokenizer.decode(item.hypotheses[0]) for item in results)
    return [' '.join(next(translated) for _ in group) for group in groups]

fallbacks = []

def protected_batch(items):
    prepared, protected_values = [], []
    for item in items:
        values = []
        def substitute(match):
            values.append(match.group())
            return 'ZXQ' + str(len(values) - 1) + 'ZXQ'
        prepared.append(protected.sub(substitute, item))
        protected_values.append(values)
    outputs = translate_raw(prepared)
    restored = []
    for original, output, values in zip(items, outputs, protected_values):
        # Some tokenizers insert spaces inside otherwise intact placeholders.
        output = re.sub(r'Z\s*X\s*Q\s*(\d+)\s*Z\s*X\s*Q', lambda m: 'ZXQ' + m[1] + 'ZXQ', output,
                        flags=re.IGNORECASE)
        indices = [int(match[1]) for match in re.finditer(r'ZXQ(\d+)ZXQ', output)]
        marker_remainder = re.sub(r'ZXQ\d+ZXQ', '', output)
        if sorted(indices) != list(range(len(values))) or re.search(r'Z\s*X\s*Q', marker_remainder, re.I):
            # Exact preservation takes precedence over fluency. Flag this path
            # for review instead of silently dropping grammar examples.
            pieces = []
            position = 0
            for match in protected.finditer(original):
                pieces.extend([(original[position:match.start()], False), (match.group(), True)])
                position = match.end()
            pieces.append((original[position:], False))
            translatable = [text for text, keep in pieces if not keep and re.search(r'\w', text)]
            translated = iter(translate_raw(translatable))
            collected = []
            for text, keep in pieces:
                if keep or not re.search(r'\w', text):
                    collected.append(text)
                else:
                    value = next(translated).strip()
                    collected.append((' ' if text[:1].isspace() else '') + value +
                                     (' ' if text[-1:].isspace() else ''))
            output = ''.join(collected)
            fallbacks.append(original)
        else:
            output = re.sub(r'ZXQ(\d+)ZXQ', lambda match: values[int(match[1])], output)
        if not re.search(r'[.!?。？！]$', original) and output.endswith('.'):
            output = output[:-1]
        if 'ZXQ' in output or re.search(r'Z\s*X\s*Q', output):
            raise ValueError('Unrestored protected token in: ' + original)
        output = output.replace('▁', ' ').strip()
        if re.search(r'[⁇�\uE000-\uF8FF]', output):
            raise ValueError('Model emitted an unknown/private-use symbol in: ' + original)
        if original[:1].isspace():
            output = ' ' + output
        if original[-1:].isspace():
            output += ' '
        restored.append(output)
    return restored

if language == 'zh' and args.output.name == 'content':
    for row in json.loads(Path('src/data/vocabulary-data.json').read_text()):
        current[row[7]] = row[5]
    for topic in json.loads(Path('src/data/grammar-data.json').read_text()):
        for example in topic['examples']:
            current[example['ru']] = example['zh']
    for pack in json.loads(Path('src/data/dialogue-packs.json').read_text()):
        for turn in pack['turns']:
            current[turn[2]] = turn[0]
    current['Хорошо, спасибо! До следующей встречи.'] = '好的，谢谢！下次见。'

pending = [key for key in source if key not in current]
for start in range(0, len(pending), 64):
    keys = pending[start:start + 64]
    inputs = keys if language == 'en' else [english[key] for key in keys]
    current.update(zip(keys, protected_batch(inputs)))
    target.write_text(json.dumps({key: current[key] for key in source if key in current},
                                ensure_ascii=False, indent=2) + '\n')
    print(f'{language}: {min(start + 64, len(pending))}/{len(pending)} new entries; '
          f'{len(current)} total; {len(fallbacks)} protected-token fallbacks', flush=True)

# Chinese example translations use their original authored Chinese sentence.
# This is a Chinese explanatory locale; it does not change the studied text.
if language == 'zh' and args.output.name == 'content':
    vocabulary = json.loads(Path('src/data/vocabulary-data.json').read_text())
    grammar = json.loads(Path('src/data/grammar-data.json').read_text())
    dialogues = json.loads(Path('src/data/dialogue-packs.json').read_text())
    for row in vocabulary:
        current[row[7]] = row[5]
    for topic in grammar:
        for example in topic['examples']:
            current[example['ru']] = example['zh']
    for pack in dialogues:
        for turn in pack['turns']:
            current[turn[2]] = turn[0]
    current['Хорошо, спасибо! До следующей встречи.'] = '好的，谢谢！下次见。'
current.update({key: value for key, value in overrides.get(language, {}).items() if key in source})
final = {key: current[key] for key in source}
target.write_text(json.dumps(final, ensure_ascii=False, indent=2) + '\n')
report = {'locale': language, 'keys': len(final), 'model': model_name,
          'modelSha256': hashlib.sha256((model / 'model/model.bin').read_bytes()).hexdigest(),
          'fallbacks': fallbacks}
Path('/tmp/hanzi-' + args.output.name + '-' + language + '-translation-report.json').write_text(
    json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(f'Finished {target}: {len(final)} keys', flush=True)
