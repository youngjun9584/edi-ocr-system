# EDI OCR 분석 시스템

제약사 EDI 이미지(S3) → OpenAI Vision 분석 → 테이블 표시

## 폴더 구조

```
edi-ocr-system/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # 루트 레이아웃
│   │   ├── page.tsx                # 메인 페이지 (상태 관리 + 레이아웃)
│   │   ├── globals.css
│   │   └── api/
│   │       ├── s3/images/route.ts  # GET  /api/s3/images
│   │       └── analyze/route.ts    # POST /api/analyze
│   ├── components/
│   │   ├── ImageList.tsx           # S3 이미지 목록 UI
│   │   └── EdiTable.tsx            # 분석 결과 테이블 UI
│   ├── lib/
│   │   ├── s3/client.ts            # S3 fetch 모듈 (Mock ↔ Real 교체 지점)
│   │   └── openai/client.ts        # OpenAI Vision 모듈 (Mock ↔ Real 교체 지점)
│   └── types/
│       └── edi.ts                  # 공통 TypeScript 타입
├── .env.local.example
├── next.config.ts
└── package.json
```

## 데이터 플로우

```
[브라우저]
  ↓ 페이지 로드
GET /api/s3/images
  → s3Client.listEdiImages()        ← S3 ListObjectsV2 (현재: Mock)
  ← EdiImage[]

  ↓ "OCR 분석" 클릭
POST /api/analyze  { imageKey }
  → s3Client.getPresignedUrl()      ← S3 presigned URL (현재: Mock)
  → openaiClient.analyzeEdiImage()  ← GPT-4o Vision (현재: Mock)
  ← EdiAnalysisResult

[브라우저] EdiTable 렌더링
```

## 실행 방법

```bash
cd edi-ocr-system
npm install
cp .env.local.example .env.local   # 환경변수 채우기
npm run dev
```

브라우저에서 http://localhost:3000 접속

## 실제 연동 방법

### 1. OpenAI

`src/lib/openai/client.ts` 하단의 `RealOpenAIClient` 주석 해제 후,
싱글턴을 `new RealOpenAIClient()`로 교체합니다.

```env
OPENAI_API_KEY=sk-...
```

### 2. AWS S3

`src/lib/s3/client.ts` 하단의 `RealS3Client` 주석 해제 후,
싱글턴을 `new RealS3Client()`로 교체합니다.

```env
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=ap-northeast-2
S3_BUCKET_NAME=your-edi-bucket
```
