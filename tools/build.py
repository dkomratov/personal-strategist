"""Assemble the English and Russian standalone Personal Strategist files."""

import argparse
import sys
import re
from pathlib import Path
from tempfile import NamedTemporaryFile


ROOT = Path(__file__).resolve().parents[1]
REFERENCES = Path("skills/strategy-session/references")

CREDITS = {
    "": "This work by dkomratov is available under the MIT License.",
    ".ru": "Автор dkomratov распространяет материал по лицензии MIT.",
}


def project_file(relative: Path) -> Path:
    """Reject links in both the source tree and the output names."""
    path = ROOT
    for part in relative.parts:
        path /= part
        if path.is_symlink():
            raise ValueError(f"Refusing symbolic link: {path.relative_to(ROOT)}")
    if path.exists() and not path.is_file():
        raise ValueError(f"Expected a regular file: {relative}")
    return path


def render(suffix: str, credit: str, license_text: str) -> bytes:
    version = project_file(Path("VERSION")).read_text(encoding="utf-8").strip()
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        raise ValueError("Invalid release version")
    sections = [f"# Personal Strategist · {version}", credit]
    for name in ("protocol", "guide", "workbook"):
        source = project_file(REFERENCES / f"{name}{suffix}.md")
        body = source.read_text(encoding="utf-8").rstrip("\n")
        if not body.strip():
            raise ValueError(f"Empty source: {source.relative_to(ROOT)}")
        sections.append(body)
    sections.append(f"```text\n{license_text}```\n")
    return "\n\n".join(sections).encode("utf-8")


def write_output(path: Path, content: bytes) -> None:
    # Replace the directory entry without ever opening an existing file for writing.
    output = NamedTemporaryFile(dir=ROOT, delete=False)
    staging = Path(output.name)
    try:
        with output:
            output.write(content)
        staging.chmod(0o644)
        staging.replace(path)
    finally:
        staging.unlink(missing_ok=True)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report stale files without writing")
    args = parser.parse_args()
    try:
        license_text = project_file(Path("LICENSE")).read_bytes().decode("utf-8")
        if not license_text.strip():
            raise ValueError("Empty LICENSE")
        if not license_text.endswith("\n"):
            license_text += "\n"

        # Validate both languages before changing either file.
        changed = {}
        for suffix, credit in CREDITS.items():
            path = project_file(Path(f"START{suffix}.md"))
            content = render(suffix, credit, license_text)
            if not path.exists() or path.read_bytes() != content:
                changed[path] = content
        if args.check:
            for path in changed:
                print(f"Missing or outdated: {path.name}", file=sys.stderr)
            return int(bool(changed))
        for path, content in changed.items():
            write_output(path, content)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
