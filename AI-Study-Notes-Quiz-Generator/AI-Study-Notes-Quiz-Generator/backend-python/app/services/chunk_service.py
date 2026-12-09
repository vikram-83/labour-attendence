import re
from typing import List


def split_into_chunks(text: str, chunk_size: int = 12000) -> List[str]:
    """Split text into chunks <= chunk_size chars, preferring paragraph/sentence boundaries."""
    paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
    pieces: List[str] = []
    for p in paragraphs:
        if len(p) <= chunk_size:
            pieces.append(p)
        else:
            pieces.extend(_split_long(p, chunk_size))

    chunks: List[str] = []
    current = ""
    for piece in pieces:
        if len(current) + len(piece) + 2 <= chunk_size:
            current = f"{current}\n\n{piece}" if current else piece
        else:
            if current:
                chunks.append(current)
            current = piece
    if current:
        chunks.append(current)
    return chunks


def _split_long(paragraph: str, size: int) -> List[str]:
    sentences = re.split(r"(?<=[.!?])\s+", paragraph)
    out, buf = [], ""
    for s in sentences:
        while len(s) > size:  # a single run-on sentence
            if buf:
                out.append(buf)
                buf = ""
            out.append(s[:size])
            s = s[size:]
        if len(buf) + len(s) + 1 <= size:
            buf = f"{buf} {s}".strip()
        else:
            if buf:
                out.append(buf)
            buf = s
    if buf:
        out.append(buf)
    return out
