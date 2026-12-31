"""Bundle the offline workbook. Only the explicitly numbered modules are used."""
import argparse
import json
import re
import sys
from build import project_file, write_output
from pathlib import Path


def source(name):
    return project_file(Path(name)).read_text(encoding="utf-8").strip()


def bundle():
    version = source("VERSION")
    if not re.fullmatch(r"0\.[2-9]\.\d+", version):
        raise ValueError("Invalid release version")
    code = []
    for index in range(2, int(version.split(".")[1]) + 1):
        code.append("{\n" + source(f"studio/chapters/{index:02}.js") + "\n}")
    prompts = []
    for suffix in ("", ".ru"):
        blocks = re.findall(r"^```text\n(.*?)\n```$", source(f"README{suffix}.md"), re.S | re.M)
        if len(blocks) != 2:
            raise ValueError("Expected a setup and a quick prompt for each language")
        prompts.append(blocks)
    parts = {
        "PROMPTS": json.dumps(prompts, ensure_ascii=False).replace("<", "\\u003c"),
        "LAUNCH": source("studio/launch.js"),
        "VERSION": version,
        "STYLE": "\n".join(source(f"studio/{name}.css") for name in ("style", "map", "exchange")),
        "CHAPTERS": "\n".join(code),
        "RUNTIME": "\n".join(source(f"studio/{name}.js") for name in ("map", "exchange", "runtime")),
    }
    page = source("studio/page.html")
    for key, content in parts.items():
        if not content or re.search(r"</(?:style|script)\b", content, re.I):
            raise ValueError(f"Unexpected content in {key}")
        page = page.replace(f"@@{key}@@", content)
    if "@@" in page:
        raise ValueError("Unresolved template marker")
    return (page + "\n").encode("utf-8")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--check", action="store_true")
    args = cli.parse_args()
    try:
        path = project_file(Path("STUDIO.html"))
        data = bundle()
        if not path.exists() or path.read_bytes() != data:
            if args.check:
                sys.exit("Missing or outdated STUDIO.html")
            write_output(path, data)
    except (OSError, ValueError) as exc:
        cli.error(str(exc))
