"""R42: measure a synthetic-only R40 local probe without touching website data."""
import argparse
import hashlib
import json
import os
import time
from pathlib import Path
from translation_probe import MODEL_ID, REVISION, WEIGHT_SHA256, run_probe, local_provider

FILES = ('config.json', 'generation_config.json', 'model.safetensors',
         'sentencepiece.bpe.model', 'special_tokens_map.json',
         'tokenizer_config.json', 'vocab.json')
EXPECTED = {'model.safetensors': WEIGHT_SHA256,
            'sentencepiece.bpe.model': 'd8f7c76ed2a5e0822be39f0a4f95a55eb19c78f4593ce609e2edbc2aea4d380a'}


def model_manifest(path, expected=EXPECTED):
    root = Path(path).resolve(strict=True)
    rows = []
    for name in FILES:
        f = root / name
        if not f.is_file():
            raise ValueError('missing model file: ' + name)
        with f.open('rb') as stream:
            digest = hashlib.file_digest(stream, 'sha256').hexdigest()
        if name in expected and digest != expected[name]:
            raise ValueError('hash mismatch: ' + name)
        if name.endswith('.json'):
            with f.open(encoding='utf-8') as stream:
                if not isinstance(json.load(stream), dict):
                    raise ValueError('invalid JSON object: ' + name)
        rows.append({'file': name, 'bytes': f.stat().st_size, 'sha256': digest,
                     'status': 'expected_hash_verified' if name in expected else 'observed_hash_only'})
    return rows


def measured_probe(provider, clock=time.perf_counter):
    timings = []
    def timed(source, language):
        t = clock()
        value = provider(source, language)
        timings.append(round(clock() - t, 6))
        return value
    start = clock()
    result = run_probe(timed)
    total = round(clock() - start, 6)
    if len(timings) != 24 or result['count'] != 24:
        raise ValueError('unexpected probe count')
    for row, elapsed in zip(result['results'], timings):
        row['inference_seconds'] = elapsed
    result['probe_seconds'] = total
    result['inference_sum_seconds'] = round(sum(timings), 6)
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--model-dir', type=Path)
    args = parser.parse_args()
    if args.model_dir is None:
        print(json.dumps({'mode': 'plan', 'model': MODEL_ID, 'revision': REVISION,
                          'files': list(FILES), 'requests': 24, 'model_inference': False}))
        return
    if os.environ.get('CURRAGH_OFFLINE_PROBE_APPROVED') != 'yes':
        parser.error('HOLD: separate limited-run approval required')
    start = time.perf_counter()
    manifest = model_manifest(args.model_dir)
    verify = time.perf_counter() - start
    start = time.perf_counter()
    provider = local_provider(args.model_dir)
    load = time.perf_counter() - start
    result = measured_probe(provider)
    result.update({'manifest': manifest, 'manifest_seconds': round(verify, 6),
                   'load_seconds': round(load, 6), 'device': 'cpu', 'threads': 2,
                   'model_inference': True})
    print(json.dumps(result, ensure_ascii=False))


if __name__ == '__main__':
    main()
