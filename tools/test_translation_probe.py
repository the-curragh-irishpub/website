import unittest
import subprocess
import sys
import tempfile
import os
import json
from pathlib import Path
from translation_probe import assess, run_probe, numbers, local_provider, CASES, LANGUAGES

class ProbeTests(unittest.TestCase):
    def test_plan(self):
        result = subprocess.run([sys.executable, str(Path(__file__).with_name('translation_probe.py'))], capture_output=True, text=True, check=True)
        self.assertEqual(json.loads(result.stdout)['translations'], 24)
    def test_guard(self):
        env = dict(os.environ, CURRAGH_OFFLINE_PROBE_APPROVED='')
        result = subprocess.run([sys.executable, str(Path(__file__).with_name('translation_probe.py')), '--model-dir', '.'], capture_output=True, text=True, env=env)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('HOLD', result.stderr)
    def test_bad_weights(self):
        with tempfile.TemporaryDirectory() as d:
            Path(d, 'model.safetensors').write_bytes(b'wrong')
            with self.assertRaisesRegex(ValueError, 'unverified'):
                local_provider(d)
    def test_full_width(self):
        self.assertEqual(numbers('９５０円'), numbers('950 yen'))
    def test_bad_numbers(self):
        self.assertIn('numeric_review', assess('20歳未満', 'Under 21', 'en')['flags'])
    def test_reordered_numbers(self):
        self.assertNotIn('numeric_review', assess('12月20日', '20 December (12)', 'en')['flags'])
    def test_missing_scripts(self):
        self.assertIn('missing_hangul', assess('試験', 'test', 'ko')['flags'])
        self.assertIn('missing_han', assess('試験', 'test', 'zh-Hans')['flags'])
    def test_kana(self):
        self.assertIn('remaining_japanese_kana', assess('試験', 'テスト', 'fr')['flags'])
    def test_empty(self):
        with self.assertRaises(ValueError):
            assess('試験', '', 'en')
    def test_probe_matrix(self):
        calls = []
        result = run_probe(lambda s, l: calls.append((s,l)) or s)
        self.assertEqual(len(calls), 24)
        self.assertEqual(len(set(calls)), len(CASES)*len(LANGUAGES))
        self.assertFalse(result['quality_approved'])
        self.assertTrue(all(x['semantic_review']=='required' for x in result['results']))
    def test_identical(self):
        self.assertIn('unchanged_source', assess('試験', '試験', 'en')['flags'])

if __name__ == '__main__':
    unittest.main()
