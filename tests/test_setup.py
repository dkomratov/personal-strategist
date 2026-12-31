"""Exercise the full command on synthetic files, never on an actual profile."""
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


class SetupTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        self.dst = self.root / "my notes"
        self.repo = self.root / "package"
        (self.repo / "tools").mkdir(parents=True)
        src = Path(__file__).resolve().parents[1]
        for f in ("tools/setup.py", "START.md", "START.ru.md"):
            shutil.copyfile(src / f, self.repo / f)

    def cli(self, *args, ok=True):
        result = subprocess.run([sys.executable, str(self.repo / "tools/setup.py"), *args],
                                cwd=self.root, capture_output=True, text=True, timeout=10)
        self.assertEqual(result.returncode == 0, ok, result.stderr)
        self.assertNotIn("Traceback", result.stderr)
        return result

    def test_both_languages_and_preservation(self):
        for lang in ("en", "ru"):
            d = self.dst.with_name("new " + lang)
            args = (d, "--lang", lang)
            self.cli(*args)
            self.assertEqual({p.name for p in d.iterdir()}, {"HANDOFF.md", "START.md"})
            if os.name == "posix":
                self.assertEqual(d.stat().st_mode & 0o077, 0)
            note = d / "HANDOFF.md"
            marker = b"synthetic-marker"
            note.write_bytes(marker)
            result = self.cli(*args, "--check")
            self.assertNotIn(marker.decode(), result.stdout + result.stderr)
            self.cli(*args, ok=False)
            self.assertEqual(note.read_bytes(), marker)
            self.cli(d, "--lang", "en" if lang == "ru" else "ru", "--check", ok=False)
            (d / "START.md").write_bytes(b"changed")
            self.cli(*args, "--check", ok=False)
            self.assertEqual(note.read_bytes(), marker)

    def test_existing_or_missing_parent(self):
        self.cli(self.dst, "--check", ok=False)
        self.cli(self.dst / "new", ok=False)
        self.assertFalse(self.dst.exists())
        self.dst.mkdir()
        self.cli(self.dst, ok=False)
        self.assertEqual(list(self.dst.iterdir()), [])

    def test_inside_package_and_other_repositories(self):
        other = self.root / "other"
        other.mkdir()
        (other / ".git").write_text("worktree", encoding="utf-8")
        checkout = self.root / "checkout"
        (checkout / ".git").mkdir(parents=True)
        (checkout / ".git" / "HEAD").write_text("ref: refs/heads/main", encoding="utf-8")
        for d in (self.repo / "notes", other / "notes", checkout / "notes", self.repo / ".." / "outside"):
            self.cli(d, ok=False)
            self.assertFalse(d.exists())

    @unittest.skipUnless(os.name == "posix", "symlink support")
    def test_symbolic_links(self):
        self.dst.symlink_to(self.root, target_is_directory=True)
        self.cli(self.dst / "notes", ok=False)
        self.assertFalse((self.root / "notes").exists())
        d = self.root / "new"
        self.cli(d)
        (d / "HANDOFF.md").unlink()
        (d / "HANDOFF.md").symlink_to(self.repo / "START.md")
        self.cli(d, "--check", ok=False)
        (self.repo / "START.md").unlink()
        (self.repo / "START.md").symlink_to(self.repo / "START.ru.md")
        self.cli(self.root / "again", ok=False)

    def test_missing_source(self):
        (self.repo / "START.md").unlink()
        self.cli(self.dst, ok=False)
        self.assertFalse(self.dst.exists())
