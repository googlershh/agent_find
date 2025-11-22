"""Data models for Negotiator Backend."""
from datetime import datetime
from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field


class VideoStatus(str, Enum):
    """Video processing status."""
    UPLOADED = "uploaded"
    PROCESSING = "processing"
    ANALYZED = "analyzed"
    SENT_TO_ADMIN = "sent_to_admin"
    FAILED = "failed"


class NegotiationStrategy(str, Enum):
    """Agent negotiation strategy."""
    AGGRESSIVE = "aggressive"
    BALANCED = "balanced"
    CONSERVATIVE = "conservative"


class VideoMetadata(BaseModel):
    """Video metadata model."""
    id: str
    filename: str
    file_path: str
    file_size: int
    uploaded_at: datetime = Field(default_factory=datetime.now)
    status: VideoStatus = VideoStatus.UPLOADED
    user_id: Optional[str] = None
    
    # Analysis results (filled after processing)
    location: Optional[str] = None
    recorded_at: Optional[datetime] = None
    duration: Optional[str] = None
    resolution: Optional[str] = None


class ChatMessage(BaseModel):
    """Chat message model."""
    role: str  # 'user' or 'assistant'
    content: str


class ChatRequest(BaseModel):
    """Chat request from frontend."""
    messages: list[ChatMessage]


class UploadResponse(BaseModel):
    """Response after video upload."""
    success: bool
    video_id: str
    filename: str
    message: str


class SendToAdminRequest(BaseModel):
    """Request to send video to admin backend."""
    video_id: str
    user_message: Optional[str] = None


class SendToAdminResponse(BaseModel):
    """Response after sending to admin."""
    success: bool
    video_id: str
    message: str
    admin_response: Optional[str] = None


class UserPermission(BaseModel):
    """User permission status."""
    user_id: str
    has_upload_permission: bool = True
    has_send_permission: bool = False  # Initially False, can be granted by agent
    max_uploads: int = 10
    current_uploads: int = 0

