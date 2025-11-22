"""Storage management for uploaded videos."""
import uuid
from pathlib import Path
from typing import Dict, Optional
import aiofiles
from fastapi import UploadFile

from config import Config
from models import VideoMetadata, VideoStatus


class VideoStorage:
    """Manage video file storage and metadata."""
    
    def __init__(self):
        """Initialize video storage."""
        self.videos: Dict[str, VideoMetadata] = {}
        Config.ensure_directories()
    
    async def save_video(
        self, 
        file: UploadFile, 
        user_id: Optional[str] = None
    ) -> VideoMetadata:
        """
        Save uploaded video file and create metadata.
        
        Args:
            file: Uploaded video file
            user_id: Optional user identifier
            
        Returns:
            VideoMetadata object with file information
        """
        # Generate unique ID
        video_id = str(uuid.uuid4())
        
        # Create safe filename
        original_filename = file.filename or "video.mp4"
        file_extension = Path(original_filename).suffix
        safe_filename = f"{video_id}{file_extension}"
        file_path = Config.UPLOAD_DIR / safe_filename
        
        # Save file
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        # Get file size
        file_size = len(content)
        
        # Create metadata
        metadata = VideoMetadata(
            id=video_id,
            filename=original_filename,
            file_path=str(file_path),
            file_size=file_size,
            status=VideoStatus.UPLOADED,
            user_id=user_id
        )
        
        # Store in memory
        self.videos[video_id] = metadata
        
        return metadata
    
    def get_video(self, video_id: str) -> Optional[VideoMetadata]:
        """
        Get video metadata by ID.
        
        Args:
            video_id: Video identifier
            
        Returns:
            VideoMetadata if found, None otherwise
        """
        return self.videos.get(video_id)
    
    def update_video_status(
        self, 
        video_id: str, 
        status: VideoStatus
    ) -> bool:
        """
        Update video processing status.
        
        Args:
            video_id: Video identifier
            status: New status
            
        Returns:
            True if updated, False if video not found
        """
        if video_id in self.videos:
            self.videos[video_id].status = status
            return True
        return False
    
    def list_videos(
        self, 
        user_id: Optional[str] = None,
        status: Optional[VideoStatus] = None
    ) -> list[VideoMetadata]:
        """
        List videos with optional filtering.
        
        Args:
            user_id: Filter by user ID
            status: Filter by status
            
        Returns:
            List of VideoMetadata objects
        """
        videos = list(self.videos.values())
        
        if user_id:
            videos = [v for v in videos if v.user_id == user_id]
        
        if status:
            videos = [v for v in videos if v.status == status]
        
        return videos
    
    def delete_video(self, video_id: str) -> bool:
        """
        Delete video file and metadata.
        
        Args:
            video_id: Video identifier
            
        Returns:
            True if deleted, False if not found
        """
        if video_id not in self.videos:
            return False
        
        metadata = self.videos[video_id]
        
        # Delete file
        file_path = Path(metadata.file_path)
        if file_path.exists():
            file_path.unlink()
        
        # Remove from memory
        del self.videos[video_id]
        
        return True


# Global storage instance
video_storage = VideoStorage()

