import hashlib
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from translation_measure import FILES, EXPECTED, model_manifest, measured_probe


class MeasureTests(unittest.TestCase):
    def test_plan(self):
        p = subprocess.run([sys.executable, str(Path(__file__).with_name('translation_measure.py'))], capture_output=True, text=True, check=True)
        v = json.loads(p.stdout)
        self.assertEqual(v['requests'], 24)
        self.assertEqual(len(v['files']), 7)
        self.assertFalse(v['model_inference'])

    def test_guard(self):
        p = subprocess.run([sys.executable, str(Path(__file__).with_name('translation_measure.py')), '--model-dir', '.'], env=dict(os.environ, CURRAGH_OFFLINE_PROBE_APPROVED=''), capture_output=True, text=True)
        self.assertNotEqual(p.returncode, 0)
        self.assertIn('HOLD', p.stderr)

    def test_manifest(self):
        with tempfile.TemporaryDirectory() as tmp:
            for name in FILES:
                Path(tmp, name).write_bytes(b'{}' if name.endswith('.json') else b'fixture')
            digest = hashlib.sha256(b'fixture').hexdigest()
            expected = dict.fromkeys(EXPECTED, digest)
            rows = model_manifest(tmp, expected)
            self.assertEqual(len(rows), 7)
            self.assertEqual(sum(r['status']=='expected_hash_verified' for r in rows), 2)
            self.assertEqual(sum(r['status']=='observed_hash_only' for r in rows), 5)
            with self.assertRaisesRegex(ValueError, 'hash mismatch'):
                model_manifest(tmp)
            Path(tmp, 'config.json').write_text('[]')
            with self.assertRaisesRegex(ValueError, 'invalid JSON'):
                model_manifest(tmp, expected)
            Path(tmp, 'config.json').unlink()
            with self.assertRaisesRegex(ValueError, 'missing model file'):
                model_manifest(tmp, expected)

    def test_timing(self):
        ticks = iter(range(50))
        result = measured_probe(lambda s, l: s, lambda: next(ticks))
        self.assertEqual(result['count'], 24)
        self.assertEqual(result['inference_sum_seconds'], 24)
        self.assertEqual(result['probe_seconds'], 49)
        self.assertTrue(all(r['inference_seconds']==1 for r in result['results']))
        self.assertFalse(result['quality_approved'])

    def test_invalid_output(self):
        with self.assertRaisesRegex(ValueError, 'invalid output'):
            measured_probe(lambda s, l: '')


if __name__ == '__main__':
    unittest.main()
