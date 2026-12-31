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

    def test_public_routes(self):
        version = (ROOT / "VERSION").read_text().strip()
        count = int(version.split(".")[1]) - 1
        for name in ["docs/STATE.md", "skills/strategy-session/SKILL.md"]:
            self.assertIn(version, (ROOT / name).read_text(encoding="utf-8"))
        for suffix in ("", ".ru"):
            guide = (ROOT / f"README{suffix}.md").read_text(encoding="utf-8")
            self.assertIn(version, guide)
            prompts = re.findall(r"^```text\n(.*?)\n```$", guide, re.M | re.S)
            self.assertEqual(len(prompts), 2)
            self.assertGreater(len(prompts[0]), len(prompts[1]))
            for prompt in prompts:
                self.assertIn(f"START{suffix}.md", prompt)
                self.assertIn("https://github.com/dkomratov/personal-strategist", prompt)
                for line in prompt.splitlines():
                    if not line.startswith("https://"):
                        self.assertLessEqual(len(line), 29, line)
            questions = re.findall(r"^> (.+)", guide, re.M)
            self.assertEqual(len(questions), count)
            self.assertTrue(all(bool(re.search("[А-Яа-я]", q)) == bool(suffix) for q in questions))
            workbook = (ROOT / f"skills/strategy-session/references/workbook{suffix}.md").read_text(encoding="utf-8")
            self.assertGreaterEqual(len(re.findall("^## ", workbook, re.M)), count)

    def test_full_guide_before_session(self):
        marker = "PS-END-" + (ROOT / "VERSION").read_text().strip().replace(".", "")
        for suffix in ("", ".ru"):
            with self.subTest(suffix=suffix):
                guide = (ROOT / f"START{suffix}.md").read_text(encoding="utf-8")
                self.assertEqual(guide.count(marker), 1)
                self.assertIn(f"\n{marker}\n\n```text\nMIT License\n", guide)
                readme = (ROOT / f"README{suffix}.md").read_text(encoding="utf-8")
                url = f"https://github.com/dkomratov/personal-strategist/releases/latest/download/START{suffix}.md"
                self.assertIn(url, readme.split("```text", 1)[0])
                for prompt in re.findall(r"^```text\n(.*?)\n```$", readme, re.M | re.S):
                    self.assertIn(url, prompt)
                    self.assertNotIn(marker, prompt)
                    self.assertIn("метк" if suffix else "marker", prompt)
                    self.assertIn("попроси" if suffix else "ask", prompt)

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
