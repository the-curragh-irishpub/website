"""Offline, synthetic-only translation qualification. No website writes or downloads."""
import argparse
import hashlib
import json
import os
import re
import unicodedata
from collections import Counter
from pathlib import Path

MODEL_ID = "facebook/m2m100_418M"
REVISION = "1fa802356610a66e78d152c9f4a16206f88315e5"
WEIGHT_SHA256 = "c061a21eec15453944783ceb4a13a216477dd4765c98fac10811818adf994968"
LANGUAGES = {"en": "en", "zh-Hans": "zh", "ko": "ko", "pt": "pt", "fr": "fr", "de": "de"}
CASES = [
    ("hours", "12月20日は臨時休業です。翌日18時から営業します。", "閉店日・翌日・18時の意味"),
    ("overnight", "金曜日は18時から翌3時まで営業します。", "曜日・翌日・営業時間"),
    ("admission", "20歳未満の方は入店できません。", "20歳未満・否定"),
    ("price", "フィッシュ＆チップスは税込950円です。", "品名・税込・950日本円"),
]


def numbers(text):
    return Counter(re.findall(r"[0-9]+", unicodedata.normalize("NFKC", text)))


def assess(source, translated, lang):
    if not isinstance(translated, str) or not translated.strip() or len(translated) > 5000:
        raise ValueError("invalid output")
    text = translated.strip()
    flags = []
    if numbers(source) != numbers(text):
        flags.append("numeric_review")
    if text == source:
        flags.append("unchanged_source")
    if lang == "ko" and not re.search(r"[가-힣]", text):
        flags.append("missing_hangul")
    if lang == "zh-Hans" and not re.search(r"[\u3400-\u9fff]", text):
        flags.append("missing_han")
    if re.search(r"[\u3040-\u30ff]", text):
        flags.append("remaining_japanese_kana")
    return {"translation": text, "flags": flags, "semantic_review": "required"}


def run_probe(provider):
    rows = []
    for key, source, review in CASES:
        for locale, model_lang in LANGUAGES.items():
            result = assess(source, provider(source, model_lang), locale)
            rows.append({"case": key, "source": source, "locale": locale,
                         "review": review, **result})
    return {"model": MODEL_ID, "revision": REVISION, "synthetic_only": True,
            "count": len(rows), "quality_approved": False, "results": rows}


def local_provider(path):
    path = Path(path).resolve(strict=True)
    weight = path / "model.safetensors"
    with weight.open("rb") as f:
        actual = hashlib.file_digest(f, "sha256").hexdigest()
    if actual != WEIGHT_SHA256:
        raise ValueError("unverified model weights")
    os.environ["HF_HUB_OFFLINE"] = "1"
    os.environ["TRANSFORMERS_OFFLINE"] = "1"
    import torch
    from transformers import M2M100ForConditionalGeneration, M2M100Tokenizer
    torch.set_num_threads(2)
    tokenizer = M2M100Tokenizer.from_pretrained(str(path), src_lang="ja", local_files_only=True)
    model = M2M100ForConditionalGeneration.from_pretrained(
        str(path), local_files_only=True, use_safetensors=True).to("cpu").eval()

    def provider(source, lang):
        inputs = tokenizer(source, return_tensors="pt", truncation=False)
        with torch.inference_mode():
            output = model.generate(**inputs, forced_bos_token_id=tokenizer.get_lang_id(lang),
                                    max_new_tokens=160, num_beams=4, do_sample=False)
        return tokenizer.batch_decode(output, skip_special_tokens=True)[0]
    return provider


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model-dir", type=Path)
    args = parser.parse_args()
    if args.model_dir is None:
        print(json.dumps({"mode": "plan", "model": MODEL_ID, "revision": REVISION,
                          "cases": len(CASES), "translations": len(CASES)*len(LANGUAGES),
                          "external_api_calls": 0}, ensure_ascii=False))
        return
    if os.environ.get("CURRAGH_OFFLINE_PROBE_APPROVED") != "yes":
        parser.error("HOLD: separate limited-run approval required")
    print(json.dumps(run_probe(local_provider(args.model_dir)), ensure_ascii=False))


if __name__ == "__main__":
    main()
