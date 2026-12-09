from typing import Optional


def build_notes_prompt(text: str, title_hint: Optional[str] = None) -> str:
    hint = f'Preferred title: "{title_hint}".\n' if title_hint else ""
    return f"""Create study notes from the SOURCE MATERIAL below.
{hint}
Return JSON with exactly this structure:
{{
  "title": "short descriptive title (max 80 chars)",
  "summary": "a clear 120-250 word summary covering the main ideas",
  "keyConcepts": [
    {{"title": "concept name", "description": "1-3 sentence explanation"}}
  ]
}}

Rules:
- Provide between 6 and 12 keyConcepts, ordered as they appear in the material.
- Each description must be self-contained and factual.

SOURCE MATERIAL:
\"\"\"
{text}
\"\"\"
"""


def build_chunk_condense_prompt(chunk: str, index: int, total: int) -> str:
    return f"""This is part {index} of {total} of a longer document.
Condense it into dense bullet-style study notes that keep every important definition, fact, formula, name and number.
Return JSON: {{"condensed": "the condensed notes as plain text"}}

PART {index}/{total}:
\"\"\"
{chunk}
\"\"\"
"""
