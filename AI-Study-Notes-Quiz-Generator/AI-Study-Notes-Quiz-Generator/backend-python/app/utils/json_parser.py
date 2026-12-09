import json
import re


def parse_json_response(raw: str) -> dict:
    """Parse model output into a dict, tolerating markdown fences and stray text."""
    if raw is None:
        raise ValueError("Empty model response")
    text = raw.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.I)
    text = re.sub(r"\s*```$", "", text)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        start, end = text.find("{"), text.rfind("}")
        if start != -1 and end > start:
            candidate = text[start : end + 1]
            candidate = re.sub(r",\s*([}\]])", r"\1", candidate)  # trailing commas
            try:
                return json.loads(candidate)
            except json.JSONDecodeError as exc:
                raise ValueError(f"Invalid JSON from model: {exc}")
        raise ValueError("Model response did not contain valid JSON")
