def build_quiz_prompt(text: str, num_questions: int) -> str:
    return f"""Create exactly {num_questions} multiple choice questions from the SOURCE MATERIAL below.

Return JSON with exactly this structure:
{{
  "questions": [
    {{
      "question": "question text",
      "options": ["option A", "option B", "option C", "option D"],
      "correctAnswer": 0,
      "explanation": "why the correct answer is right"
    }}
  ]
}}

Rules:
- Each question has EXACTLY 4 options and exactly one correct option.
- "correctAnswer" is the zero-based index (0-3) of the correct option.
- Spread the correct answer position across 0, 1, 2 and 3; do not always use the same index.
- Distractors must be plausible but clearly wrong. No "all of the above" or "none of the above".
- Mix recall, understanding and application questions.
- Explanations are 1-2 sentences.

SOURCE MATERIAL:
\"\"\"
{text}
\"\"\"
"""
