"""Admin backend A2A client."""
import httpx
from typing import Optional

from a2a.client import A2AClient
from a2a.types import (
    Message,
    MessageSendParams,
    Part,
    Role,
    TextPart,
    Task
)

from config import Config
from models import VideoMetadata


class AdminBackendClient:
    """
    관리자 백엔드와 통신하는 A2A 클라이언트.
    
    A2A 프로토콜을 사용하여 관리자 백엔드의 에이전트와 통신합니다.
    """
    
    def __init__(self, admin_url: str = Config.ADMIN_BACKEND_URL):
        """
        Initialize admin backend client.
        
        Args:
            admin_url: 관리자 백엔드 URL
        """
        self.admin_url = admin_url
        self.client: Optional[A2AClient] = None
    
    async def connect(self):
        """관리자 백엔드에 연결."""
        try:
            self.client = await A2AClient.from_url(
                self.admin_url,
                httpx_client=httpx.AsyncClient(timeout=30.0)
            )
        except Exception as e:
            print(f"Failed to connect to admin backend: {e}")
            raise
    
    async def send_video_for_analysis(
        self, 
        video: VideoMetadata,
        user_message: Optional[str] = None
    ) -> dict:
        """
        영상 분석 요청을 관리자 백엔드로 전송.
        
        Args:
            video: 전송할 영상 메타데이터
            user_message: 사용자 메시지 (선택)
            
        Returns:
            응답 딕셔너리
        """
        if not self.client:
            await self.connect()
        
        # 메시지 구성
        message_text = self._build_analysis_request_message(video, user_message)
        
        # A2A Message 생성
        message = Message(
            role=Role.user,
            message_id=f"video-analysis-{video.id}",
            parts=[Part(root=TextPart(text=message_text))]
        )
        
        try:
            # A2A 프로토콜로 메시지 전송
            response = await self.client.send_message(
                MessageSendParams(message=message)
            )
            
            # 응답 처리
            if isinstance(response, Task):
                return {
                    "success": True,
                    "task_id": response.id,
                    "status": response.status.state.value if response.status else "unknown",
                    "message": "영상 분석 요청이 전송되었습니다."
                }
            elif isinstance(response, Message):
                # 즉시 응답 메시지인 경우
                response_text = ""
                if response.parts:
                    for part in response.parts:
                        if hasattr(part.root, 'text'):
                            response_text = part.root.text
                            break
                
                return {
                    "success": True,
                    "message": response_text or "영상 분석 요청이 접수되었습니다."
                }
            else:
                return {
                    "success": False,
                    "message": "예상치 못한 응답 형식입니다."
                }
        
        except Exception as e:
            return {
                "success": False,
                "message": f"전송 실패: {str(e)}"
            }
    
    def _build_analysis_request_message(
        self, 
        video: VideoMetadata,
        user_message: Optional[str] = None
    ) -> str:
        """
        영상 분석 요청 메시지 구성.
        
        Args:
            video: 영상 메타데이터
            user_message: 사용자 메시지
            
        Returns:
            구성된 메시지 텍스트
        """
        message_parts = [
            "# 영상 분석 요청",
            "",
            f"**Video ID**: {video.id}",
            f"**Filename**: {video.filename}",
            f"**File Path**: {video.file_path}",
            f"**File Size**: {video.file_size} bytes",
            f"**Uploaded At**: {video.uploaded_at.isoformat()}",
        ]
        
        if video.location:
            message_parts.append(f"**Location**: {video.location}")
        
        if video.resolution:
            message_parts.append(f"**Resolution**: {video.resolution}")
        
        if user_message:
            message_parts.extend([
                "",
                "## 사용자 메시지",
                user_message
            ])
        
        message_parts.extend([
            "",
            "---",
            "이 영상을 분석하고 원하는 장면을 찾아주세요."
        ])
        
        return "\n".join(message_parts)
    
    async def get_task_status(self, task_id: str) -> dict:
        """
        태스크 상태 조회.
        
        Args:
            task_id: 태스크 ID
            
        Returns:
            태스크 상태 딕셔너리
        """
        if not self.client:
            await self.connect()
        
        try:
            from a2a.types import TaskQueryParams
            
            task = await self.client.get_task(
                TaskQueryParams(id=task_id)
            )
            
            return {
                "success": True,
                "task_id": task.id,
                "status": task.status.state.value if task.status else "unknown",
                "context_id": task.context_id
            }
        
        except Exception as e:
            return {
                "success": False,
                "message": f"상태 조회 실패: {str(e)}"
            }
    
    async def close(self):
        """클라이언트 연결 종료."""
        if self.client and hasattr(self.client, '_httpx_client'):
            await self.client._httpx_client.aclose()


# Global client instance
admin_client = AdminBackendClient()

