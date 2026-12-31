"""Offline checks for the public documents and the standalone build."""
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
SKILL = Path("skills/strategy-session")
REFS = SKILL / "references"
PARTS = ("protocol", "guide", "workbook")
LANGUAGES = {"": "en", ".ru": "ru"}
CYRILLIC = re.compile("[А-Яа-я]")
LINKS = re.compile(r'\[[^\]\n]*\]\(([^)\s]+)|^\s*\[[^\]\n]+\]:\s+(\S+)', re.M)


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


class DistributionTest(unittest.TestCase):
    def test_portable_contents_and_license(self):
        license_text = read("LICENSE")
        self.assertTrue(license_text.startswith("MIT License\n"))
        self.assertIn("Copyright (c) 2026 dkomratov", license_text)
        self.assertEqual(read(SKILL / "LICENSE"), license_text)
        for suffix, lang in LANGUAGES.items():
            with self.subTest(language=lang):
                title, credit, body = read(f"START{suffix}.md").split("\n\n", 2)
                self.assertEqual(title, "# Personal Strategist · " + read("VERSION").strip())
                self.assertIn("dkomratov", credit)
                self.assertIn("MIT", credit)
                self.assertEqual(bool(CYRILLIC.search(credit)), lang == "ru")
                sections = []
                for part in PARTS:
                    content = read(REFS / f"{part}{suffix}.md").rstrip("\n")
                    self.assertTrue(content.startswith("## "))
                    self.assertEqual(bool(CYRILLIC.search(content)), lang == "ru", part)
                    sections.append(content)
                sections.append(f"```text\n{license_text}```\n")
                self.assertEqual(body, "\n\n".join(sections))

    def test_blocks_and_topics_match(self):
        layouts = []
        for suffix, label in (("", "Block"), (".ru", "Блок")):
            guide = read(REFS / f"guide{suffix}.md")
            layout = []
            for line in guide.splitlines():
                block = re.match(rf"^### {label} (\d+)\. .+", line)
                topic = re.match(r"^\*\*(\d+)\. .+?\*\*", line)
                if block:
                    layout.append((int(block[1]), []))
                if topic:
                    self.assertTrue(layout, "Topic outside a block")
                    layout[-1][1].append(int(topic[1]))
            self.assertEqual([n for n, _ in layout], list(range(1, 6)))
            self.assertTrue(all(topics for _, topics in layout))
            self.assertEqual([n for _, topics in layout for n in topics], list(range(1, 16)))
            layouts.append(layout)
        self.assertEqual(layouts[0], layouts[1])

    def test_entry_points(self):
        skill = read(SKILL / "SKILL.md")
        self.assertRegex(skill, r"(?s)^---\nname: strategy-session\ndescription: .+?\n---\n")
        self.assertIn("@AGENTS.md", read("CLAUDE.md"))
        for suffix in LANGUAGES:
            start = f"START{suffix}.md"
            readme = read(f"README{suffix}.md")
            self.assertIn(f"]({start})", readme)
            self.assertIn(f"](assets/route{suffix}.svg)", readme)
            self.assertIn(f"]({start})", read("AGENTS.md"))
            for part in PARTS:
                self.assertIn(f"](references/{part}{suffix}.md)", skill)

    def test_local_links(self):
        for folder in (".", "docs", "docs/decisions", "examples", SKILL, REFS):
            for doc in (ROOT / folder).glob("*.md"):
                self.assertFalse(doc.is_symlink(), doc)
                for inline, reference in LINKS.findall(read(doc)):
                    link = inline or reference
                    with self.subTest(doc=doc.relative_to(ROOT), link=link):
                        url = urlsplit(link)
                        if url.scheme == "https":
                            self.assertTrue(url.hostname)
                            continue
                        self.assertFalse(url.scheme or url.netloc)
                        path = unquote(url.path)
                        self.assertFalse(Path(path).is_absolute())
                        target = (doc.parent / path).resolve() if path else doc
                        self.assertTrue(target.is_relative_to(ROOT))
                        self.assertTrue(target.exists(), link)
                        if url.fragment and target.suffix == ".md":
                            headings = re.findall(r"^#+ (.+)$", read(target), re.M)
                            anchors = {re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-")
                                       for h in headings}
                            self.assertIn(unquote(url.fragment), anchors)

    def test_static_localized_diagrams(self):
        ns = "{http://www.w3.org/2000/svg}"
        lang_attr = "{http://www.w3.org/XML/1998/namespace}lang"
        tags = {ns + tag for tag in "svg title desc defs linearGradient stop path circle g text tspan".split()}
        attrs = set(("aria-labelledby cx cy d fill font-family font-size font-weight height "
                     "id offset r role stop-color stroke stroke-width text-anchor transform "
                     "viewBox width x x2 y y2").split()) | {lang_attr}
        for suffix, lang in LANGUAGES.items():
            with self.subTest(language=lang):
                source = read(f"assets/route{suffix}.svg")
                self.assertNotRegex(source, r"<!DOCTYPE|<!ENTITY|<\?(?!xml\s)")
                svg = ET.fromstring(source)
                self.assertEqual(svg.tag, ns + "svg")
                self.assertEqual(svg.get(lang_attr), lang)
                captions = "".join("".join(node.itertext()) for node in svg.iter(ns + "text"))
                self.assertTrue(any(char.isalpha() for char in captions))
                self.assertEqual(bool(CYRILLIC.search(captions)), lang == "ru")
                ids = [node.attrib["id"] for node in svg.iter() if "id" in node.attrib]
                self.assertEqual(len(ids), len(set(ids)))
                for tag in ("title", "desc"):
                    label = svg.find(ns + tag)
                    self.assertIsNotNone(label)
                    self.assertIn(label.get("id"), svg.attrib["aria-labelledby"].split())
                    self.assertTrue(label.text.strip())
                    self.assertEqual(bool(CYRILLIC.search(label.text)), lang == "ru")
                for node in svg.iter():
                    self.assertIn(node.tag, tags)
                    self.assertFalse(set(node.attrib) - attrs, node.attrib)
                    for attr in ("stroke", "fill", "stop-color"):
                        if attr in node.attrib:
                            paint = node.attrib[attr]
                            if paint.startswith("url("):
                                self.assertIn(paint, {f"url(#{key})" for key in ids})
                            else:
                                self.assertRegex(paint, r"^(none|#[0-9a-fA-F]{6})$")


class BuildTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.cwd = Path(temp.name).resolve()
        self.repo = self.cwd / "project"
        (self.repo / "tools").mkdir(parents=True)
        (self.repo / REFS).mkdir(parents=True)
        inputs = [REFS / f"{part}{suffix}.md" for suffix in LANGUAGES for part in PARTS]
        for path in ["tools/build.py", "VERSION", "LICENSE", *inputs]:
            shutil.copyfile(ROOT / path, self.repo / path)

    def build(self, *args, ok=True):
        result = subprocess.run([sys.executable, "-B", str(self.repo / "tools/build.py"), *args],
                                cwd=self.cwd, capture_output=True, text=True, timeout=10)
        self.assertEqual(result.returncode == 0, ok, result.stderr)
        self.assertNotIn("Traceback", result.stderr)
        return result

    def test_build_includes_only_selected_inputs(self):
        for path in ("HANDOFF.md", "examples/sample.md", REFS / "draft.md", REFS / "private.ru.md"):
            file = self.repo / path
            file.parent.mkdir(exist_ok=True)
            file.write_bytes(b"synthetic-marker")
        before = set(self.cwd.rglob("*"))
        self.build("--check", ok=False)
        self.assertEqual(set(self.cwd.rglob("*")), before)
        self.build()
        outputs = {self.repo / f"START{suffix}.md" for suffix in LANGUAGES}
        self.assertEqual(set(self.cwd.rglob("*")), before | outputs)
        for output in outputs:
            self.assertEqual(output.read_bytes(), (ROOT / output.name).read_bytes())
        self.build("--check")

    def test_check_detects_changes_without_repair(self):
        self.build()
        en = self.repo / "START.md"
        ru = self.repo / "START.ru.md"
        previous = ru.read_bytes()
        with (self.repo / REFS / "guide.ru.md").open("ab") as guide:
            guide.write(b"\nsynthetic-change\n")
        self.assertIn(ru.name, self.build("--check", ok=False).stderr)
        self.assertEqual(ru.read_bytes(), previous)
        self.build()
        self.assertIn(b"synthetic-change", ru.read_bytes())
        self.assertEqual(en.read_bytes(), (ROOT / en.name).read_bytes())
        en.write_bytes(b"damaged")
        self.assertIn(en.name, self.build("--check", ok=False).stderr)
        self.assertEqual(en.read_bytes(), b"damaged")
        self.build()
        self.build("--check")
        self.assertEqual(en.read_bytes(), (ROOT / en.name).read_bytes())

    def test_incomplete_translation_prevents_partial_build(self):
        (self.repo / REFS / "workbook.ru.md").unlink()
        self.build(ok=False)
        self.assertFalse((self.repo / "START.md").exists())
        self.assertFalse((self.repo / "START.ru.md").exists())

    @unittest.skipUnless(os.name == "posix", "symlink support")
    def test_rejects_links_before_writing(self):
        outside = self.cwd / "outside.md"
        outside.write_bytes(b"preserve")
        output = self.repo / "START.ru.md"
        output.symlink_to(outside)
        self.build(ok=False)
        self.assertTrue(output.is_symlink())
        self.assertFalse((self.repo / "START.md").exists())
        self.assertEqual(outside.read_bytes(), b"preserve")
        output.unlink()
        refs = self.repo / REFS
        moved = refs.rename(self.cwd / "references")
        refs.symlink_to(moved, target_is_directory=True)
        self.build(ok=False)
        self.assertFalse((self.repo / "START.md").exists())
        self.assertFalse(output.exists())
