// S3에서 가져온 EDI 이미지 메타데이터
export interface EdiImage {
  key: string;        // S3 object key
  url: string;        // presigned URL or public URL
  fileName: string;
  lastModified: Date;
  sizeBytes: number;
}

// OpenAI 분석 결과 — EDI 품목 한 행
export interface EdiLineItem {
  productCode: string;   // 의약품 코드
  productName: string;   // 품명
  specification: string; // 규격
  unit: string;          // 단위
  quantity: number;      // 수량
  unitPrice: number;     // 단가 (원)
  supplyAmount: number;  // 공급가액 (원)
  vat: number;           // 부가세 (원)
  totalAmount: number;   // 합계 (원)
}

// EDI 문서 전체 분석 결과
export interface EdiAnalysisResult {
  imageKey: string;
  analyzedAt: string;       // ISO 8601
  issuer: string;           // 발행사명
  issueDate: string;        // 발행일 (YYYY-MM-DD)
  documentNumber: string;   // 문서번호
  recipient: string;        // 수신처
  items: EdiLineItem[];
  totalSupplyAmount: number;
  totalVat: number;
  grandTotal: number;
  rawText?: string;         // OCR 원문 (디버그용)
}

// API 응답 공통 래퍼
export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string };
