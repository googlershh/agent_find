"""Negotiator Agent implementation."""
from a2a.server.agent_execution import AgentExecutor, RequestContext
from a2a.server.events import EventQueue
from a2a.server.tasks import TaskUpdater
from a2a.types import TaskState, TextPart, Part
from a2a.utils.message import new_agent_text_message

from models import NegotiationStrategy, UserPermission


class NegotiatorAgent(AgentExecutor):
    """
    사용자용 협상 에이전트.
    
    기능:
    - 챗봇 대화 처리
    - 협상 전략 설정
    - 권한 판단 (향후 자동화)
    """
    
    def __init__(self):
        """Initialize negotiator agent."""
        self.user_permissions: dict[str, UserPermission] = {}
        self.negotiation_strategies: dict[str, NegotiationStrategy] = {}
    
    async def execute(
        self, 
        context: RequestContext, 
        event_queue: EventQueue
    ) -> None:
        """
        에이전트 실행 로직.
        
        Args:
            context: 요청 컨텍스트 (메시지, 태스크 ID 등)
            event_queue: 이벤트 큐 (응답을 전송하기 위해 사용)
        """
        task_updater = TaskUpdater(
            event_queue,
            context.task_id,
            context.context_id
        )
        
        # 사용자 메시지 가져오기
        user_message = ""
        if context.message and context.message.parts:
            for part in context.message.parts:
                if hasattr(part.root, 'text'):
                    user_message = part.root.text
                    break
        
        # Working 상태로 업데이트
        await task_updater.update_status(
            TaskState.working,
            message=new_agent_text_message(
                "요청을 처리하고 있습니다...",
                context_id=task_updater.context_id,
                task_id=task_updater.task_id
            )
        )
        
        # 메시지 처리
        response_text = await self._process_message(user_message, context)
        
        # 완료 상태로 업데이트
        await task_updater.update_status(
            TaskState.completed,
            message=new_agent_text_message(
                response_text,
                context_id=task_updater.context_id,
                task_id=task_updater.task_id
            ),
            final=True
        )
    
    async def _process_message(
        self, 
        user_message: str, 
        context: RequestContext
    ) -> str:
        """
        사용자 메시지 처리.
        
        Args:
            user_message: 사용자 입력 메시지
            context: 요청 컨텍스트
            
        Returns:
            에이전트 응답 메시지
        """
        message_lower = user_message.lower()
        
        # 협상 전략 변경 요청
        if any(keyword in message_lower for keyword in ['전략', 'strategy', '공격적', 'aggressive']):
            return self._handle_strategy_change(user_message)
        
        # 권한 관련 요청
        if any(keyword in message_lower for keyword in ['권한', 'permission', '전송', 'send']):
            return self._handle_permission_request(user_message)
        
        # 가격/협상 관련
        if any(keyword in message_lower for keyword in ['가격', 'price', '협상', 'negotiate']):
            return self._handle_negotiation(user_message)
        
        # 데이터 관련
        if any(keyword in message_lower for keyword in ['데이터', 'data', '영상', 'video']):
            return self._handle_data_query(user_message)
        
        # 기본 응답
        return f"""안녕하세요! Negotiator Agent입니다.

다음과 같은 요청을 도와드릴 수 있습니다:
- 협상 전략 변경 (공격적/균형/보수적)
- 데이터 전송 권한 확인
- 가격 협상
- 영상 데이터 조회

어떻게 도와드릴까요?"""
    
    def _handle_strategy_change(self, message: str) -> str:
        """협상 전략 변경 처리."""
        if '공격적' in message or 'aggressive' in message.lower():
            return """✅ 협상 전략을 '공격적'으로 변경했습니다.

높은 가격으로 데이터를 판매하며, 협상에서 강한 입장을 취합니다.
예상 수익이 증가하지만, 거래 성사율이 다소 낮을 수 있습니다."""
        
        elif '보수적' in message or 'conservative' in message.lower():
            return """✅ 협상 전략을 '보수적'으로 변경했습니다.

안정적인 가격으로 빠른 거래를 선호합니다.
거래 성사율이 높지만, 수익은 다소 낮을 수 있습니다."""
        
        else:
            return """✅ 협상 전략을 '균형'으로 변경했습니다.

적정 가격과 거래 성사율의 균형을 맞춥니다.
가장 안정적이고 추천되는 전략입니다."""
    
    def _handle_permission_request(self, message: str) -> str:
        """권한 요청 처리."""
        # TODO: 실제 권한 로직 구현
        return """🔐 권한 확인 중...

현재 상태:
- 영상 업로드: ✅ 허용됨
- 관리자 전송: ⏳ 검토 중

관리자 백엔드로 영상을 전송하려면:
1. 영상 업로드 완료
2. 데이터 페이지에서 '전송' 버튼 클릭
3. 권한 승인 대기

추가 권한이 필요하시면 말씀해주세요."""
    
    def _handle_negotiation(self, message: str) -> str:
        """협상 관련 처리."""
        return """💰 협상 정보

현재 시장 가격:
- 일반 영상: 80-120 AST
- 고품질 영상: 150-200 AST
- 특수 장면: 200-300 AST

협상 전략에 따라 제안 가격이 조정됩니다.
더 나은 가격을 원하시면 '공격적' 전략으로 변경해보세요."""
    
    def _handle_data_query(self, message: str) -> str:
        """데이터 조회 처리."""
        return """📊 데이터 현황

업로드된 영상: 확인 필요
처리 대기 중: 확인 필요

자세한 정보는 '데이터' 탭에서 확인하실 수 있습니다."""
    
    def check_permission(self, user_id: str, action: str) -> bool:
        """
        사용자 권한 확인.
        
        Args:
            user_id: 사용자 ID
            action: 수행하려는 작업 ('upload', 'send', etc.)
            
        Returns:
            권한이 있으면 True, 없으면 False
        """
        # 사용자 권한이 없으면 생성 (기본 권한)
        if user_id not in self.user_permissions:
            self.user_permissions[user_id] = UserPermission(user_id=user_id)
        
        permission = self.user_permissions[user_id]
        
        if action == 'upload':
            return permission.has_upload_permission and \
                   permission.current_uploads < permission.max_uploads
        
        elif action == 'send':
            # TODO: 향후 자동화 - 에이전트가 조건 판단
            # 현재는 수동으로 항상 허용
            return True
        
        return False
    
    def grant_permission(self, user_id: str, action: str) -> bool:
        """
        권한 부여.
        
        Args:
            user_id: 사용자 ID
            action: 권한을 부여할 작업
            
        Returns:
            성공 여부
        """
        if user_id not in self.user_permissions:
            self.user_permissions[user_id] = UserPermission(user_id=user_id)
        
        permission = self.user_permissions[user_id]
        
        if action == 'send':
            permission.has_send_permission = True
            return True
        
        return False
    
    async def cancel(
        self, 
        context: RequestContext, 
        event_queue: EventQueue
    ) -> None:
        """태스크 취소 처리."""
        task_updater = TaskUpdater(
            event_queue,
            context.task_id,
            context.context_id
        )
        
        await task_updater.update_status(
            TaskState.canceled,
            message=new_agent_text_message(
                "요청이 취소되었습니다.",
                context_id=task_updater.context_id,
                task_id=task_updater.task_id
            ),
            final=True
        )

