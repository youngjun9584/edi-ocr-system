/**
 * OpenAI Vision 분석 모듈
 *
 * 실제 연동 시:
 *   - openai 패키지의 OpenAI 클라이언트 사용
 *   - 모델: gpt-4o (vision 지원)
 *   - 환경변수: OPENAI_API_KEY
 */

import type { EdiAnalysisResult, EdiLineItem } from "@/types/edi";

// ── 인터페이스 ──────────────────────────────────────────────────────────────

export interface AnalyzeOptions {
  imageUrl: string;   // presigned URL 또는 공개 URL
  imageKey: string;   // S3 key (결과 추적용)
}

export interface IOpenAIClient {
  analyzeEdiImage(options: AnalyzeOptions): Promise<EdiAnalysisResult>;
}

// ── System Prompt ────────────────────────────────────────────────────────────

const EDI_SYSTEM_PROMPT = `
당신은 제약사 EDI(전자문서교환) 서류 OCR 전문가입니다.
이미지에서 텍스트를 추출하고 아래 JSON 형식으로 정확하게 구조화하세요.

반환 형식 (JSON만 반환, 설명 없음):
{
  "issuer": "발행사명",
  "issueDate": "YYYY-MM-DD",
  "documentNumber": "문서번호",
  "recipient": "수신처명",
  "items": [
    {
      "productCode": "의약품코드",
      "productName": "품명",
      "specification": "규격",
      "unit": "단위",
      "quantity": 수량(숫자),
      "unitPrice": 단가(숫자),
      "supplyAmount": 공급가액(숫자),
      "vat": 부가세(숫자),
      "totalAmount": 합계(숫자)
    }
  ],
  "totalSupplyAmount": 총공급가액(숫자),
  "totalVat": 총부가세(숫자),
  "grandTotal": 총합계(숫자),
  "rawText": "OCR로 읽은 원문 전체"
}

읽을 수 없는 필드는 빈 문자열("") 또는 0으로 채우세요.
`.trim();

// ── Mock 구현 (실제 키 연결 전 사용) ────────────────────────────────────────

const MOCK_ITEMS: EdiLineItem[] = [
  {
    productCode: "A01234567",
    productName: "아목시실린캡슐 250mg",
    specification: "250mg/Cap",
    unit: "Cap",
    quantity: 100,
    unitPrice: 450,
    supplyAmount: 45000,
    vat: 4500,
    totalAmount: 49500,
  },
  {
    productCode: "B09876543",
    productName: "이부프로펜정 400mg",
    specification: "400mg/T",
    unit: "T",
    quantity: 200,
    unitPrice: 320,
    supplyAmount: 64000,
    vat: 6400,
    totalAmount: 70400,
  },
  {
    productCode: "C05551234",
    productName: "오메프라졸캡슐 20mg",
    specification: "20mg/Cap",
    unit: "Cap",
    quantity: 50,
    unitPrice: 980,
    supplyAmount: 49000,
    vat: 4900,
    totalAmount: 53900,
  },
];

class MockOpenAIClient implements IOpenAIClient {
  async analyzeEdiImage(options: AnalyzeOptions): Promise<EdiAnalysisResult> {
    // TODO: Replace with real OpenAI API call (see RealOpenAIClient below)
    await simulateLatency(1500);

    return {
      imageKey: options.imageKey,
      analyzedAt: new Date().toISOString(),
      issuer: "(주)한국제약",
      issueDate: "2024-01-15",
      documentNumber: "EDI-2024-001234",
      recipient: "서울병원 약국",
      items: MOCK_ITEMS,
      totalSupplyAmount: 158000,
      totalVat: 15800,
      grandTotal: 173800,
      rawText: "[MOCK] OCR 원문이 여기에 표시됩니다.",
    };
  }
}

// ── 실제 OpenAI 구현 골격 (연동 시 주석 해제) ────────────────────────────────
/*
import OpenAI from "openai";

class RealOpenAIClient implements IOpenAIClient {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  async analyzeEdiImage(options: AnalyzeOptions): Promise<EdiAnalysisResult> {
    const response = await this.client.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 4096,
      messages: [
        { role: "system", content: EDI_SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: options.imageUrl, detail: "high" },
            },
            { type: "text", text: "이 EDI 서류를 분석하고 JSON으로 반환하세요." },
          ],
        },
      ],
    });

    const raw = response.choices[0].message.content ?? "{}";
    const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());

    return {
      imageKey: options.imageKey,
      analyzedAt: new Date().toISOString(),
      ...parsed,
    };
  }
}
*/

// ── 싱글턴 export ────────────────────────────────────────────────────────────

export const openaiClient: IOpenAIClient = new MockOpenAIClient();

// ── 유틸 ─────────────────────────────────────────────────────────────────────

function simulateLatency(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export { EDI_SYSTEM_PROMPT };
