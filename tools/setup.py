"""Optional local setup. No network, no writes to existing workspaces."""
import argparse
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
NOTES = {
    "en": "# Personal Strategist · handoff\n\nYou decide what to keep. Source access is off.\n",
    "ru": "# Personal Strategist · точка продолжения\n\nТы решаешь, что сохранить. Доступ к источникам закрыт.\n",
}


def location(arg):
    path = Path(arg).expanduser().absolute()
    if ".." in path.parts or path.resolve() != path:
        raise ValueError("Use a direct path without symbolic links or '..'.")
    for parent in (path, *path.parents):
        git = parent / ".git"
        # A worktree may use a pointer file. Some sandboxes mount empty .git placeholders.
        managed = (git.is_file() or git.is_symlink() or os.path.lexists(git / "HEAD")
                   or os.path.lexists(parent / ".hg") or os.path.lexists(parent / ".svn"))
        if parent == ROOT or managed:
            raise ValueError("Choose a private directory outside the project and version control.")
    return path


def instructions(lang):
    src = ROOT / ("START.ru.md" if lang == "ru" else "START.md")
    if src.is_symlink() or not src.is_file():
        raise ValueError("Missing or unsafe source file.")
    return src.read_bytes()


def setup(path, lang, check):
    body = instructions(lang)
    if check:
        guide = path / "START.md"
        notes = path / "HANDOFF.md"
        if not path.is_dir() or any(f.is_symlink() or not f.is_file() for f in (guide, notes)):
            raise ValueError("Missing or unexpected workspace files.")
        if guide.read_bytes() != body:
            raise ValueError("Instruction mismatch. Confirm language and release.")
        print("OK · START.md matches the selected release. HANDOFF.md is present.")
        return

    # Never merge a workspace. The operating system rejects an existing path.
    path.mkdir(mode=0o700)
    try:
        for name, content in (("START.md", body), ("HANDOFF.md", NOTES[lang].encode("utf-8"))):
            with (path / name).open("xb") as f:
                f.write(content)
    except OSError:
        print("Setup incomplete. Inspect the new directory before retrying.", file=sys.stderr)
        raise
    print("Created START.md and HANDOFF.md. Open START.md in your assistant.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", help="New directory under an existing private parent")
    parser.add_argument("--lang", choices=tuple(NOTES), default="en")
    parser.add_argument("--check", action="store_true", help="Verify an existing workspace without reading notes")
    args = parser.parse_args()
    try:
        setup(location(args.directory), args.lang, args.check)
    except (ValueError, OSError, RuntimeError) as exc:
        parser.exit(1, f"Setup stopped. {exc}\n")


if __name__ == "__main__":
    main()
