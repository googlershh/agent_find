"""Main FastAPI application with A2A Agent server."""
import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from a2a.server.apps.jsonrpc import A2AFastAPIApplication
from a2a.server.request_handlers import DefaultRequestHandler
from a2a.server.tasks import InMemoryTaskStore
from a2a.server.events import InMemoryQueueManager
from a2a.types import (
    AgentCard,
    AgentCapabilities,
    AgentSkill,
    Message,
    MessageSendParams,
    Part,
    Role,
    TextPart
)

from config import Config
from agent import NegotiatorAgent
from models import (
    ChatRequest,
    UploadResponse,
    SendToAdminRequest,
    SendToAdminResponse,
    VideoStatus
)
from storage import video_storage
from admin_client import admin_client


# Initialize A2A Agent
agent_executor = NegotiatorAgent()

# Create Agent Card
agent_card = AgentCard(
    name=Config.AGENT_NAME,
    description=Config.AGENT_DESCRIPTION,
    url=f"http://{Config.HOST}:{Config.PORT}",
    version=Config.AGENT_VERSION,
    capabilities=AgentCapabilities(
        streaming=True,
        push_notifications=False
    ),
    skills=[
        AgentSkill(
            id="chat",
            name="채팅",
            description="챗봇 대화 및 협상 전략 설정",
            tags=["chat", "conversation"],
            examples=["협상 전략을 변경해줘", "공격적으로 협상하고 싶어요"]
        ),
        AgentSkill(
            id="permission_check",
            name="권한 확인",
            description="사용자 권한 확인 및 부여",
            tags=["permission", "authorization"],
            examples=["권한이 있나요?", "전송 권한을 주세요"]
        ),
        AgentSkill(
            id="negotiation",
            name="가격 협상",
            description="데이터 가격 협상",
            tags=["negotiation", "pricing"],
            examples=["현재 가격은 얼마인가요?", "협상 전략을 알려주세요"]
        )
    ],
    default_input_modes=["text"],
    default_output_modes=["text"]
)

# Build A2A FastAPI App
# Create necessary components for the request handler
task_store = InMemoryTaskStore()
queue_manager = InMemoryQueueManager()

# Create HTTP request handler
http_handler = DefaultRequestHandler(
    agent_executor=agent_executor,
    task_store=task_store,
    queue_manager=queue_manager
)

# Define lifespan event handler
@asynccontextmanager
async def lifespan(app: FastAPI):
    """애플리케이션 생명주기 관리."""
    # Startup
    yield
    # Shutdown
    await admin_client.close()

# Create A2A FastAPI Application
a2a_app = A2AFastAPIApplication(
    agent_card=agent_card,
    http_handler=http_handler
)

# Build base app
app = a2a_app.build(
    title="Negotiator Backend",
    description="사용자용 데이터 협상 백엔드 with A2A Agent",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 프로덕션에서는 특정 origin만 허용
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============= REST API Endpoints =============

@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "service": "Negotiator Backend",
        "version": Config.AGENT_VERSION,
        "status": "running"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "agent": Config.AGENT_NAME
    }


@app.post("/api/upload", response_model=UploadResponse)
async def upload_video(file: UploadFile = File(...)):
    """
    영상 업로드 엔드포인트.
    
    프론트엔드에서 영상 파일을 업로드합니다.
    """
    try:
        # 파일 확장자 확인
        if not file.filename:
            raise HTTPException(status_code=400, detail="Filename is required")
        
        # 영상 파일 저장
        metadata = await video_storage.save_video(file, user_id="default_user")
        
        return UploadResponse(
            success=True,
            video_id=metadata.id,
            filename=metadata.filename,
            message="영상이 성공적으로 업로드되었습니다."
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/send-to-admin", response_model=SendToAdminResponse)
async def send_to_admin(request: SendToAdminRequest):
    """
    관리자 백엔드로 영상 전송 (수동 트리거).
    
    사용자가 버튼을 클릭하면 A2A 프로토콜로 관리자 백엔드에 전송합니다.
    """
    try:
        # 영상 메타데이터 조회
        video = video_storage.get_video(request.video_id)
        if not video:
            raise HTTPException(status_code=404, detail="Video not found")
        
        # 권한 확인
        has_permission = agent_executor.check_permission("default_user", "send")
        if not has_permission:
            raise HTTPException(
                status_code=403,
                detail="관리자 전송 권한이 없습니다. 에이전트와 대화하여 권한을 요청하세요."
            )
        
        # 상태 업데이트
        video_storage.update_video_status(
            request.video_id,
            VideoStatus.PROCESSING
        )
        
        # 관리자 백엔드로 전송
        response = await admin_client.send_video_for_analysis(
            video,
            user_message=request.user_message
        )
        
        if response.get("success"):
            # 전송 성공
            video_storage.update_video_status(
                request.video_id,
                VideoStatus.SENT_TO_ADMIN
            )
            
            return SendToAdminResponse(
                success=True,
                video_id=request.video_id,
                message="영상이 관리자 백엔드로 전송되었습니다.",
                admin_response=response.get("message")
            )
        else:
            # 전송 실패
            video_storage.update_video_status(
                request.video_id,
                VideoStatus.FAILED
            )
            
            raise HTTPException(
                status_code=500,
                detail=response.get("message", "관리자 백엔드 전송 실패")
            )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/chat")
async def chat(request: ChatRequest):
    """
    챗봇 대화 엔드포인트.
    
    프론트엔드에서 A2A Agent와 대화합니다.
    스트리밍 응답을 지원합니다.
    """
    try:
        # 마지막 사용자 메시지 추출
        user_message = ""
        for msg in reversed(request.messages):
            if msg.role == "user":
                user_message = msg.content
                break
        
        # A2A Message 생성
        message = Message(
            role=Role.user,
            message_id=f"chat-{len(request.messages)}",
            parts=[Part(root=TextPart(text=user_message))]
        )
        
        # A2A Agent에 직접 메시지 전송 (내부 호출)
        # 실제로는 RequestContext를 만들어서 execute를 호출해야 하지만
        # 간단히 처리하기 위해 agent의 메서드를 직접 호출
        from a2a.server.agent_execution import RequestContext
        
        context = RequestContext(
            task_id=f"task-{len(request.messages)}",
            context_id=f"context-{len(request.messages)}",
            message=message
        )
        
        # 간단한 응답 (실제로는 execute를 통해 처리)
        response_text = await agent_executor._process_message(user_message, context)
        
        # 스트리밍 응답 생성
        async def generate():
            # 응답을 청크로 나누어 전송
            chunk_size = 20
            for i in range(0, len(response_text), chunk_size):
                chunk = response_text[i:i + chunk_size]
                yield chunk.encode('utf-8')
        
        return StreamingResponse(
            generate(),
            media_type="text/plain",
            headers={"X-Content-Type-Options": "nosniff"}
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/videos")
async def list_videos():
    """업로드된 영상 목록 조회."""
    try:
        videos = video_storage.list_videos()
        return {
            "success": True,
            "videos": [
                {
                    "id": v.id,
                    "filename": v.filename,
                    "file_size": v.file_size,
                    "status": v.status.value,
                    "uploaded_at": v.uploaded_at.isoformat()
                }
                for v in videos
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    uvicorn.run(
        app,
        host=Config.HOST,
        port=Config.PORT,
        log_level="info"
    )

