import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    GEMINI_API_KEY: str = "" if os.getenv("GEMINI_API_KEY", "").startswith("your_") else os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    PORT: int = int(os.getenv("PORT", "8000"))
    MAX_FILE_SIZE_MB: int = int(os.getenv("MAX_FILE_SIZE_MB", "20"))
    CHUNK_SIZE: int = int(os.getenv("CHUNK_SIZE", "12000"))
    MAX_DIRECT_CHARS: int = int(os.getenv("MAX_DIRECT_CHARS", "30000"))
    DEFAULT_NUM_QUESTIONS: int = int(os.getenv("DEFAULT_NUM_QUESTIONS", "10"))
    ALLOWED_ORIGINS: list = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "*").split(",")]


settings = Settings()
