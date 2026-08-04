from __future__ import annotations

import argparse
import hashlib
import zipfile
from pathlib import Path

from docx import Document


def pt(value):
    return None if value is None else round(value.pt, 2)


def inches(value):
    return None if value is None else round(value.inches, 3)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("inputs", nargs="+", type=Path)
    args = parser.parse_args()

    for path in args.inputs:
        data = path.read_bytes()
        document = Document(path)
        print(f"===== {path.name} =====")
        print(f"sha256={hashlib.sha256(data).hexdigest()}")
        print(f"bytes={len(data)} sections={len(document.sections)} tables={len(document.tables)}")

        with zipfile.ZipFile(path) as package:
            names = package.namelist()
            print(f"package_parts={len(names)}")
            print("preserve_parts=" + ",".join(name for name in names if name.startswith(("word/header", "word/footer", "word/theme", "word/numbering", "customXml"))))

        for index, section in enumerate(document.sections, start=1):
            print(
                "section={} size={}x{} margins={}/{}/{}/{} header={} footer={}".format(
                    index,
                    inches(section.page_width),
                    inches(section.page_height),
                    inches(section.top_margin),
                    inches(section.right_margin),
                    inches(section.bottom_margin),
                    inches(section.left_margin),
                    inches(section.header_distance),
                    inches(section.footer_distance),
                )
            )
            print("header_text=" + " | ".join(p.text.strip() for p in section.header.paragraphs if p.text.strip()))
            print("footer_text=" + " | ".join(p.text.strip() for p in section.footer.paragraphs if p.text.strip()))

        for style_name in ("Normal", "Heading 1", "Heading 2", "Heading 3", "toc 1", "toc 2", "toc 3"):
            if style_name not in document.styles:
                continue
            style = document.styles[style_name]
            font = style.font
            fmt = style.paragraph_format
            print(
                f"style={style_name} font={font.name} size={pt(font.size)} bold={font.bold} italic={font.italic} "
                f"align={fmt.alignment} before={pt(fmt.space_before)} after={pt(fmt.space_after)} "
                f"line={fmt.line_spacing} left={inches(fmt.left_indent)} first={inches(fmt.first_line_indent)}"
            )
        print()


if __name__ == "__main__":
    main()
