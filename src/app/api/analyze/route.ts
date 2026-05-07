import { NextRequest, NextResponse } from "next/server";
import { s3Client } from "@/lib/s3/client";
import { openaiClient } from "@/lib/openai/client";
import type { ApiResponse, EdiAnalysisResult } from "@/types/edi";

interface AnalyzeRequestBody {
  imageKey: string;
}

export async function POST(
  req: NextRequest
): Promise<NextResponse<ApiResponse<EdiAnalysisResult>>> {
  try {
    const body: AnalyzeRequestBody = await req.json();

    if (!body.imageKey) {
      return NextResponse.json(
        { success: false, error: "imageKey가 필요합니다." },
        { status: 400 }
      );
    }

    // 1. S3에서 presigned URL 생성
    const imageUrl = await s3Client.getPresignedUrl(body.imageKey, 900);

    // 2. OpenAI Vision으로 분석
    const result = await openaiClient.analyzeEdiImage({
      imageUrl,
      imageKey: body.imageKey,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "분석 중 오류가 발생했습니다.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
