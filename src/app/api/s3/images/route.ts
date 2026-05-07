import { NextResponse } from "next/server";
import { s3Client } from "@/lib/s3/client";
import type { ApiResponse, EdiImage } from "@/types/edi";

export async function GET(): Promise<NextResponse<ApiResponse<EdiImage[]>>> {
  try {
    const images = await s3Client.listEdiImages({ prefix: "edi/" });
    return NextResponse.json({ success: true, data: images });
  } catch (err) {
    const message = err instanceof Error ? err.message : "S3 조회 중 오류가 발생했습니다.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
