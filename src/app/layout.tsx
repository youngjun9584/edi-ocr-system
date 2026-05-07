import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EDI OCR 분석 시스템",
  description: "제약사 EDI 이미지 OCR → 테이블 변환",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
