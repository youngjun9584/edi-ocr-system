"use client";

import type { EdiImage } from "@/types/edi";

interface Props {
  images: EdiImage[];
  selectedKey: string | null;
  analyzing: boolean;
  onSelect: (key: string) => void;
  onAnalyze: (key: string) => void;
}

export default function ImageList({ images, selectedKey, analyzing, onSelect, onAnalyze }: Props) {
  if (images.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 text-sm">
        S3에서 불러올 이미지가 없습니다.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-100">
      {images.map((img) => {
        const isSelected = img.key === selectedKey;
        return (
          <li
            key={img.key}
            className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-blue-50 transition-colors ${
              isSelected ? "bg-blue-50 border-l-4 border-blue-500" : ""
            }`}
            onClick={() => onSelect(img.key)}
          >
            {/* 썸네일 */}
            <div className="w-14 h-14 flex-shrink-0 rounded overflow-hidden bg-gray-100 border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.fileName}
                className="w-full h-full object-cover"
              />
            </div>

            {/* 메타 */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{img.fileName}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {new Date(img.lastModified).toLocaleDateString("ko-KR")} ·{" "}
                {(img.sizeBytes / 1024).toFixed(0)} KB
              </p>
            </div>

            {/* 분석 버튼 */}
            <button
              disabled={analyzing && isSelected}
              onClick={(e) => {
                e.stopPropagation();
                onAnalyze(img.key);
              }}
              className="flex-shrink-0 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
            >
              {analyzing && isSelected ? "분석 중…" : "OCR 분석"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
