try:
    import pymupdf as fitz  # PyMuPDF >= 1.24.3 (same API as `fitz`)
except ImportError:  # older versions
    import fitz


def extract_text_from_pdf_bytes(data: bytes) -> str:
    """Extract raw text from every page of a PDF given as bytes."""
    doc = fitz.open(stream=data, filetype="pdf")
    try:
        if doc.needs_pass:
            raise ValueError("PDF is password protected")
        return "\n\n".join(page.get_text("text") for page in doc)
    finally:
        doc.close()
