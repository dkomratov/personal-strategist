"""Check the shipped HTML, its sources, and the offline module suite."""
from pathlib import Path
import re
import shutil
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]


class StudioTest(unittest.TestCase):
    def test_bundle(self):
        subprocess.run([sys.executable, "tools/studio.py", "--check"], cwd=ROOT, check=True)
        page = (ROOT / "STUDIO.html").read_text(encoding="utf-8")
        version = (ROOT / "VERSION").read_text().strip()
        self.assertIn("Personal Strategist · " + version, page)
        self.assertEqual(page.count('register({'), int(version.split('.')[1]) - 1)
        self.assertIn("connect-src 'none'", page)
        self.assertNotRegex(page, re.compile(
            r'\b(?:src|href)\s*=\s*["\x27]https?:|\.innerHTML\b|\b(?:fetch|eval|XMLHttpRequest|localStorage|sessionStorage)\b', re.I))

    def test_manifest(self):
        manifest = (ROOT / "distribution.txt").read_text().splitlines()
        self.assertEqual(sorted(set(manifest)), manifest)
        for name in manifest:
            target = ROOT / name
            self.assertTrue(target.is_file() and not target.is_symlink(), name)
            self.assertTrue(target.resolve().is_relative_to(ROOT))
        for name in ["VERSION", "STUDIO.html", "tests/run.cjs", "tools/studio.py"]:
            self.assertIn(name, manifest)
        for folder in ("studio", "tests/modes"):
            for path in (ROOT / folder).rglob("*"):
                if path.is_file():
                    self.assertIn(str(path.relative_to(ROOT)), manifest)

    @unittest.skipUnless(shutil.which("node"), "Node.js is needed for the chapter tests")
    def test_chapters(self):
        subprocess.run(["node", "tests/run.cjs"], cwd=ROOT, timeout=30, check=True)
