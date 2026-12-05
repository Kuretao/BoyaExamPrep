#!/usr/bin/env python3
"""Reapply versioned translation edits without downloading models or using APIs."""
import json
from pathlib import Path


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def load_review_maps(root=Path('.')):
    corrections = read_json(root / 'scripts/i18n-content-overrides.json')
    for relative in ['src/i18n/review-corrections.json',
                     'src/i18n/review-extra-corrections.json']:
        path = root / relative
        if path.exists():
            for locale, values in read_json(path).items():
                if isinstance(values, dict):
                    corrections.setdefault(locale, {}).update(values)
    # The final full lexical/grammar edits supersede earlier sampled reviews.
    for locale, relatives in {
        'es': ['src/i18n/review-grammar-es.json'],
        'ko': ['src/i18n/review-vocabulary-ko.json'],
        'vi': ['src/i18n/review-vocabulary-vi.json'],
        'th': ['scripts/i18n-content-glosses.th.json',
               'scripts/i18n-content-grammar.th.json'],
    }.items():
        for relative in relatives:
            path = root / relative
            if path.exists():
                corrections.setdefault(locale, {}).update(read_json(path))
    return corrections


def apply_reviews(root=Path('.')):
    corrections = load_review_maps(root)
    for kind, source_path in [('content', 'src/i18n/content/source.json'),
                              ('generated-ui', 'src/i18n/ui-source.json')]:
        source = read_json(root / source_path)
        for locale in ['en', 'zh', 'ko', 'vi', 'th', 'es']:
            path = root / f'src/i18n/{kind}/{locale}.json'
            catalog = read_json(path)
            catalog.update({key: value for key, value in corrections.get(locale, {}).items()
                            if key in source})
            if kind == 'generated-ui':
                # Component/runtime UI overrides are maintained separately; mirror
                # them into draft assets so an exported draft is also usable.
                ui_path = root / f'src/i18n/ui/{locale}.json'
                if ui_path.exists():
                    catalog.update({key: value for key, value in read_json(ui_path).items()
                                    if key in source})
            ordered = {key: catalog[key].replace('▁', ' ') for key in source}
            path.write_text(json.dumps(ordered, ensure_ascii=False, indent=2) + '\n',
                            encoding='utf-8')
            print(f'{locale}/{kind}: {len(ordered)} entries; final review overlays applied')


if __name__ == '__main__':
    apply_reviews()
