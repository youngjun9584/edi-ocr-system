"use client";

import type { EdiAnalysisResult } from "@/types/edi";

interface Props {
  result: EdiAnalysisResult;
}

const KRW = (n: number) =>
  n.toLocaleString("ko-KR", { style: "currency", currency: "KRW" });

export default function EdiTable({ result }: Props) {
  return (
    <div className="space-y-6">
      {/* 문서 헤더 정보 */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
        <InfoRow label="발행사" value={result.issuer} />
        <InfoRow label="수신처" value={result.recipient} />
        <InfoRow label="발행일" value={result.issueDate} />
        <InfoRow label="문서번호" value={result.documentNumber} />
        <InfoRow
          label="분석일시"
          value={new Date(result.analyzedAt).toLocaleString("ko-KR")}
        />
      </div>

      {/* 품목 테이블 */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
            <tr>
              {[
                "의약품 코드",
                "품명",
                "규격",
                "단위",
                "수량",
                "단가",
                "공급가액",
                "부가세",
                "합계",
              ].map((h) => (
                <th key={h} className="px-3 py-2 text-left whitespace-nowrap font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {result.items.map((item, idx) => (
              <tr key={idx} className="hover:bg-gray-50">
                <td className="px-3 py-2 font-mono text-xs">{item.productCode}</td>
                <td className="px-3 py-2 font-medium whitespace-nowrap">{item.productName}</td>
                <td className="px-3 py-2 text-gray-500">{item.specification}</td>
                <td className="px-3 py-2">{item.unit}</td>
                <td className="px-3 py-2 text-right">{item.quantity.toLocaleString()}</td>
                <td className="px-3 py-2 text-right">{KRW(item.unitPrice)}</td>
                <td className="px-3 py-2 text-right">{KRW(item.supplyAmount)}</td>
                <td className="px-3 py-2 text-right">{KRW(item.vat)}</td>
                <td className="px-3 py-2 text-right font-semibold">{KRW(item.totalAmount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50 font-semibold text-gray-800 text-sm">
            <tr>
              <td colSpan={6} className="px-3 py-2 text-right">합계</td>
              <td className="px-3 py-2 text-right">{KRW(result.totalSupplyAmount)}</td>
              <td className="px-3 py-2 text-right">{KRW(result.totalVat)}</td>
              <td className="px-3 py-2 text-right text-blue-700">{KRW(result.grandTotal)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* 원문 (접기/펼치기) */}
      {result.rawText && (
        <details className="text-xs text-gray-500">
          <summary className="cursor-pointer select-none font-medium text-gray-600 mb-1">
            OCR 원문 보기
          </summary>
          <pre className="bg-gray-50 rounded p-3 overflow-auto whitespace-pre-wrap">
            {result.rawText}
          </pre>
        </details>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="text-gray-400 w-20 shrink-0">{label}</span>
      <span className="text-gray-800 font-medium">{value}</span>
    </div>
  );
}
