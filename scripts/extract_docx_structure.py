from __future__ import annotations

import argparse
from pathlib import Path

from docx import Document
from docx.document import Document as DocumentType
from docx.table import Table
from docx.text.paragraph import Paragraph
from docx.oxml.table import CT_Tbl
from docx.oxml.text.paragraph import CT_P


def iter_block_items(parent: DocumentType):
    for child in parent.element.body.iterchildren():
        if isinstance(child, CT_P):
            yield Paragraph(child, parent)
        elif isinstance(child, CT_Tbl):
            yield Table(child, parent)


def clean(value: str) -> str:
    return " ".join(value.replace("\u00a0", " ").split())


def extract(path: Path) -> str:
    document = Document(path)
    lines = [
        f"FILE: {path}",
        f"PARAGRAPHS: {len(document.paragraphs)}",
        f"TABLES: {len(document.tables)}",
        f"INLINE_SHAPES: {len(document.inline_shapes)}",
        "",
    ]

    paragraph_index = 0
    table_index = 0
    for block in iter_block_items(document):
        if isinstance(block, Paragraph):
            paragraph_index += 1
            text = clean(block.text)
            if text:
                lines.append(
                    f"P{paragraph_index:04d} [{block.style.name if block.style else ''}] {text}"
                )
            continue

        table_index += 1
        lines.append(f"TABLE {table_index:03d} ({len(block.rows)}x{len(block.columns)})")
        for row_index, row in enumerate(block.rows, start=1):
            cells = [clean(cell.text) for cell in row.cells]
            lines.append(f"  R{row_index:03d}: " + " || ".join(cells))
        lines.append("END TABLE")

    return "\n".join(lines) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("output_dir", type=Path)
    parser.add_argument("inputs", nargs="+", type=Path)
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)

    for input_path in args.inputs:
        output_path = args.output_dir / f"{input_path.stem}.txt"
        output_path.write_text(extract(input_path), encoding="utf-8")
        print(output_path)


if __name__ == "__main__":
    main()
