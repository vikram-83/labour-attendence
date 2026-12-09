import re
import unicodedata


def clean_text(text: str) -> str:
    """Normalise whitespace and strip common PDF artifacts."""
    if not text:
        return ""
    text = unicodedata.normalize("NFKC", text)
    text = text.replace("\x00", "").replace("\u00ad", "")  # null bytes, soft hyphens
    text = re.sub(r"-\n(?=[a-z])", "", text)  # re-join hyphenated line breaks
    text = re.sub(r"(?mi)^\s*(page\s*)?\d+\s*(of\s*\d+)?\s*$", "", text)  # page numbers
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"(?<!\n)\n(?!\n)", " ", text)  # single newlines -> space
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()
