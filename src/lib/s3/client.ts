/**
 * S3 이미지 fetch 모듈
 *
 * 실제 연동 시:
 *   - @aws-sdk/client-s3 의 S3Client + ListObjectsV2Command 사용
 *   - getSignedUrl(@aws-sdk/s3-request-presigner) 로 presigned URL 생성
 *   - 환경변수: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, S3_BUCKET_NAME
 */

import type { EdiImage } from "@/types/edi";

// ── 인터페이스 ──────────────────────────────────────────────────────────────

export interface S3ListOptions {
  prefix?: string;  // 특정 폴더(prefix) 하위만 조회
  maxKeys?: number;
}

export interface IS3Client {
  listEdiImages(options?: S3ListOptions): Promise<EdiImage[]>;
  getPresignedUrl(key: string, expiresInSeconds?: number): Promise<string>;
}

// ── Mock 구현 (실제 키 연결 전 사용) ────────────────────────────────────────

const MOCK_IMAGES: EdiImage[] = [
  {
    key: "edi/2024/01/sample-edi-001.jpg",
    url: "https://placehold.co/800x600/e2e8f0/475569?text=EDI+Sample+001",
    fileName: "sample-edi-001.jpg",
    lastModified: new Date("2024-01-15T09:00:00Z"),
    sizeBytes: 245760,
  },
  {
    key: "edi/2024/01/sample-edi-002.jpg",
    url: "https://placehold.co/800x600/e2e8f0/475569?text=EDI+Sample+002",
    fileName: "sample-edi-002.jpg",
    lastModified: new Date("2024-01-20T11:30:00Z"),
    sizeBytes: 312400,
  },
  {
    key: "edi/2024/02/sample-edi-003.jpg",
    url: "https://placehold.co/800x600/e2e8f0/475569?text=EDI+Sample+003",
    fileName: "sample-edi-003.jpg",
    lastModified: new Date("2024-02-05T14:20:00Z"),
    sizeBytes: 198200,
  },
];

class MockS3Client implements IS3Client {
  async listEdiImages(_options?: S3ListOptions): Promise<EdiImage[]> {
    // TODO: Replace with real S3 ListObjectsV2Command
    await simulateLatency(400);
    return MOCK_IMAGES;
  }

  async getPresignedUrl(key: string, _expiresInSeconds = 3600): Promise<string> {
    // TODO: Replace with real getSignedUrl from @aws-sdk/s3-request-presigner
    await simulateLatency(100);
    const mock = MOCK_IMAGES.find((img) => img.key === key);
    return mock?.url ?? `https://placehold.co/800x600?text=${encodeURIComponent(key)}`;
  }
}

// ── 실제 S3Client 구현 골격 (연동 시 주석 해제) ─────────────────────────────
/*
import { S3Client, ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

class RealS3Client implements IS3Client {
  private client: S3Client;
  private bucket: string;

  constructor() {
    this.client = new S3Client({
      region: process.env.AWS_REGION!,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });
    this.bucket = process.env.S3_BUCKET_NAME!;
  }

  async listEdiImages(options: S3ListOptions = {}): Promise<EdiImage[]> {
    const command = new ListObjectsV2Command({
      Bucket: this.bucket,
      Prefix: options.prefix ?? "edi/",
      MaxKeys: options.maxKeys ?? 100,
    });
    const response = await this.client.send(command);
    return (response.Contents ?? []).map((obj) => ({
      key: obj.Key!,
      url: "",  // presigned URL은 별도 호출
      fileName: obj.Key!.split("/").pop()!,
      lastModified: obj.LastModified!,
      sizeBytes: obj.Size!,
    }));
  }

  async getPresignedUrl(key: string, expiresInSeconds = 3600): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }
}
*/

// ── 싱글턴 export ────────────────────────────────────────────────────────────

export const s3Client: IS3Client = new MockS3Client();

// ── 유틸 ─────────────────────────────────────────────────────────────────────

function simulateLatency(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
