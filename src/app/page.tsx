"use client";

import { useCallback, useEffect, useState } from "react";
import ImageList from "@/components/ImageList";
import EdiTable from "@/components/EdiTable";
import type { EdiAnalysisResult, EdiImage } from "@/types/edi";

type Status = "idle" | "loading-images" | "analyzing" | "done" | "error";

export default function HomePage() {
  const [images, setImages] = useState<EdiImage[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [result, setResult] = useState<EdiAnalysisResult | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");

  // S3 이미지 목록 로드
  const loadImages = useCallback(async () => {
    setStatus("loading-images");
    setErrorMsg("");
    try {
      const res = await fetch("/api/s3/images");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setImages(json.data);
      setStatus("idle");
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "이미지 로드 실패");
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  // OCR 분석 실행
  const handleAnalyze = async (imageKey: string) => {
    setSelectedKey(imageKey);
    setResult(null);
    setStatus("analyzing");
    setErrorMsg("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageKey }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setResult(json.data);
      setStatus("done");
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "분석 실패");
      setStatus("error");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* 헤더 */}
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">EDI OCR 분석 시스템</h1>
        <p className="text-sm text-gray-500 mt-1">
          S3에 저장된 제약사 EDI 이미지를 선택하여 OCR 분석 후 테이블로 확인합니다.
        </p>
      </header>

      <div className="flex gap-6">
        {/* 좌측: 이미지 목록 */}
        <aside className="w-80 flex-shrink-0">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-700">EDI 이미지 목록</h2>
              <button
                onClick={loadImages}
                disabled={status === "loading-images"}
                className="text-xs text-blue-600 hover:underline disabled:text-gray-400"
              >
                {status === "loading-images" ? "로딩 중…" : "새로고침"}
              </button>
            </div>

            {status === "loading-images" ? (
              <div className="py-12 text-center text-sm text-gray-400">이미지 목록 로딩 중…</div>
            ) : (
              <ImageList
                images={images}
                selectedKey={selectedKey}
                analyzing={status === "analyzing"}
                onSelect={setSelectedKey}
                onAnalyze={handleAnalyze}
              />
            )}
          </div>
        </aside>

        {/* 우측: 분석 결과 */}
        <main className="flex-1 min-w-0">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 min-h-[400px]">
            {status === "analyzing" && (
              <div className="flex flex-col items-center justify-center h-64 gap-3 text-gray-400">
                <Spinner />
                <p className="text-sm">OpenAI Vision으로 분석 중입니다…</p>
              </div>
            )}

            {status === "error" && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                오류: {errorMsg}
              </div>
            )}

            {status === "done" && result && <EdiTable result={result} />}

            {(status === "idle" || status === "loading-images") && !result && (
              <div className="flex flex-col items-center justify-center h-64 gap-2 text-gray-300">
                <DocumentIcon />
                <p className="text-sm">좌측에서 이미지를 선택하고 OCR 분석을 실행하세요.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin h-8 w-8 text-blue-500"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v8H4z"
      />
    </svg>
  );
}

function DocumentIcon() {
  return (
    <svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth={1} viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  );
}
