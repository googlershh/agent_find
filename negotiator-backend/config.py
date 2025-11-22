"""Configuration settings for Negotiator Backend."""
import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


class Config:
    """Application configuration."""
    
    # Server settings
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8001"))
    
    # Storage settings
    BASE_DIR: Path = Path(__file__).parent
    UPLOAD_DIR: Path = BASE_DIR / os.getenv("UPLOAD_DIR", "uploads")
    
    # Admin backend settings
    ADMIN_BACKEND_URL: str = os.getenv("ADMIN_BACKEND_URL", "http://localhost:8000")
    
    # Agent settings
    AGENT_NAME: str = "Negotiator Agent"
    AGENT_DESCRIPTION: str = "사용자 데이터 협상 및 관리 에이전트"
    AGENT_VERSION: str = "1.0.0"
    
    # OpenAI settings (optional)
    OPENAI_API_KEY: str | None = os.getenv("OPENAI_API_KEY")
    
    @classmethod
    def ensure_directories(cls):
        """Ensure required directories exist."""
        cls.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# Initialize directories on import
Config.ensure_directories()

