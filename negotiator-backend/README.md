# Negotiator Backend

사용자용 데이터 협상 백엔드 with A2A Agent

## 아키텍처

```
사용자 프론트엔드 (negotiator-front)
    ↓ REST API
사용자 백엔드 (negotiator-backend:8001) - A2A Agent
    ↓ A2A Protocol
관리자 백엔드 (localhost:8000) - A2A Agent
```

## 기능

### A2A Agent
- 챗봇 대화 처리
- 협상 전략 설정 (aggressive, balanced, conservative)
- 사용자 권한 판단

### REST API
- `POST /api/upload`: 영상 업로드
- `POST /api/send-to-admin`: 관리자 백엔드로 전송 (수동)
- `POST /api/chat`: 챗봇 대화
- `GET /api/videos`: 업로드된 영상 목록

### A2A Protocol 통신
- 관리자 백엔드와 JSON-RPC 프로토콜로 통신
- 영상 분석 요청 전송

## 설치 및 실행

### 1. 가상환경 활성화

```bash
cd negotiator-backend
source .venv/Scripts/activate  # Windows Git Bash
# 또는
.venv\Scripts\activate  # Windows CMD
```

### 2. 의존성 설치

```bash
pip install -r requirements.txt
```

### 3. 환경 변수 설정

`.env.example`을 `.env`로 복사하고 필요한 값을 설정:

```bash
cp .env.example .env
```

`.env` 파일:
```
HOST=0.0.0.0
PORT=8001
ADMIN_BACKEND_URL=http://localhost:8000
UPLOAD_DIR=./uploads
```

### 4. 서버 실행

```bash
python main.py
```

또는

```bash
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

서버가 실행되면:
- API: http://localhost:8001
- A2A 에이전트 카드: http://localhost:8001/.well-known/agent.json
- A2A JSON-RPC: http://localhost:8001/v1/rpc
- API 문서: http://localhost:8001/docs

## API 사용 예시

### 영상 업로드

```bash
curl -X POST "http://localhost:8001/api/upload" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@video.mp4"
```

응답:
```json
{
  "success": true,
  "video_id": "uuid-here",
  "filename": "video.mp4",
  "message": "영상이 성공적으로 업로드되었습니다."
}
```

### 관리자 백엔드로 전송

```bash
curl -X POST "http://localhost:8001/api/send-to-admin" \
  -H "Content-Type: application/json" \
  -d '{
    "video_id": "uuid-here",
    "user_message": "이 영상을 분석해주세요"
  }'
```

### 챗봇 대화

```bash
curl -X POST "http://localhost:8001/api/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "협상 전략을 공격적으로 바꿔줘"}
    ]
  }'
```

## 프론트엔드 연동

`negotiator-front/src/components/chat/ChatModal.tsx`의 72번째 줄:

```typescript
const response = await fetch('http://localhost:8001/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ messages: conversationHistory }),
});
```

## 구조

```
negotiator-backend/
├── main.py              # FastAPI + A2A Agent 서버
├── agent.py             # NegotiatorAgent (챗봇, 권한 판단)
├── models.py            # 데이터 모델
├── config.py            # 설정
├── storage.py           # 로컬 파일 저장 관리
├── admin_client.py      # 관리자 백엔드 A2A 클라이언트
├── requirements.txt     # 의존성
├── .env.example         # 환경 변수 예시
├── .env                 # 환경 변수 (git 무시)
└── uploads/             # 업로드된 영상 저장
```

## 향후 확장

- [ ] 권한 자동 판단 로직 추가
- [ ] S3 스토리지 연동
- [ ] 결제 시스템 통합
- [ ] A2A Agent 간 자율적 협상
- [ ] LLM 통합 (OpenAI, Anthropic 등)

## 문제 해결

### 관리자 백엔드 연결 실패

관리자 백엔드(localhost:8000)가 실행 중인지 확인:
```bash
curl http://localhost:8000/.well-known/agent.json
```

### 업로드 폴더 권한 오류

uploads 폴더 권한 확인:
```bash
mkdir -p uploads
chmod 755 uploads
```

## 라이선스

MIT

