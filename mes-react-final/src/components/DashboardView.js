import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, RefreshCw, Trash2, Sliders, ChevronDown, ChevronUp } from 'lucide-react';

export default function DashboardView({ currentUser, metrics, logs, onTriggerAction }) {
  const [showBackdoor, setShowBackdoor] = useState(false);

  // 설비 알람 확인 상태 관리
  const [checkedAlarms, setCheckedAlarms] = useState({});

  const toggleAlarm = (id) => {
    setCheckedAlarms(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // 가상 대시보드 차트 데이터
  const productionLineData = [
    { hour: '00:00', today: 15, yesterday: 12 },
    { hour: '04:00', today: 22, yesterday: 18 },
    { hour: '08:00', today: 38, yesterday: 29 },
    { hour: '12:00', today: 48, yesterday: 44 },
    { hour: '16:00', today: 53, yesterday: 51 },
    { hour: '20:00', today: 47, yesterday: 49 },
    { hour: '24:00', today: 35, yesterday: 38 }
  ];

  const defectRateData = [
    { hour: '00:00', rate: 0.4 },
    { hour: '04:00', rate: 0.8 },
    { hour: '08:00', rate: 1.2 },
    { hour: '12:00', rate: 0.6 },
    { hour: '16:00', rate: 0.9 },
    { hour: '20:00', rate: 0.7 },
    { hour: '24:00', rate: 0.5 }
  ];

  const maxProdVal = 60;
  const prodW = 280;
  const prodH = 100;
  const prodPad = 20;

  const todayPoints = productionLineData.map((d, i) => {
    const x = prodPad + (i * (prodW - prodPad * 2)) / (productionLineData.length - 1);
    const y = prodH - prodPad - (d.today / maxProdVal) * (prodH - prodPad * 2);
    return { x, y, val: d.today };
  });

  const yesterdayPoints = productionLineData.map((d, i) => {
    const x = prodPad + (i * (prodW - prodPad * 2)) / (productionLineData.length - 1);
    const y = prodH - prodPad - (d.yesterday / maxProdVal) * (prodH - prodPad * 2);
    return { x, y, val: d.yesterday };
  });

  const todayD = todayPoints.length > 0
    ? `M ${todayPoints[0].x} ${todayPoints[0].y} ` + todayPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const yesterdayD = yesterdayPoints.length > 0
    ? `M ${yesterdayPoints[0].x} ${yesterdayPoints[0].y} ` + yesterdayPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  return (
    <div className="space-y-6">

      {/* 5대 핵심 KPI 요약 지표 행 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between min-h-[100px]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-400 block tracking-tight">오늘 총 생산량</span>
            <div className="w-7 h-7 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 font-bold shrink-0">🍜</div>
          </div>
          <div className="mt-2">
            <h3 className="text-lg font-extrabold text-slate-900 font-sans tracking-tight">
              {(152430 + (metrics.totalStock || 0)).toLocaleString()} <span className="text-xs font-normal text-slate-500">개</span>
            </h3>
            <span className="text-[9px] font-bold text-orange-600 font-mono mt-0.5 block">전일 대비 ▲ 12.5%</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between min-h-[100px]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-400 block tracking-tight">평균 가동률</span>
            <div className="w-7 h-7 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 font-bold shrink-0">⚙️</div>
          </div>
          <div className="mt-2">
            <h3 className="text-lg font-extrabold text-slate-900 font-sans tracking-tight">
              96.8 <span className="text-xs font-normal text-slate-500">%</span>
            </h3>
            <span className="text-[9px] font-bold text-emerald-600 font-mono mt-0.5 block">전일 대비 ▲ 3.6%</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between min-h-[100px]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-400 block tracking-tight">불량률</span>
            <div className="w-7 h-7 bg-rose-50 rounded-full flex items-center justify-center text-rose-500 font-bold shrink-0">⚠️</div>
          </div>
          <div className="mt-2">
            <h3 className="text-lg font-extrabold text-rose-600 font-sans tracking-tight">
              0.68 <span className="text-xs font-normal text-slate-500">%</span>
            </h3>
            <span className="text-[9px] font-bold text-emerald-600 font-mono mt-0.5 block">전일 대비 ▼ 0.15%</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between min-h-[100px]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-400 block tracking-tight">금일 출하량</span>
            <div className="w-7 h-7 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 font-bold shrink-0">🚚</div>
          </div>
          <div className="mt-2">
            <h3 className="text-lg font-extrabold text-slate-900 font-sans tracking-tight">
              82,300 <span className="text-xs font-normal text-slate-500">개</span>
            </h3>
            <span className="text-[9px] font-bold text-orange-600 font-mono mt-0.5 block">전일 대비 ▲ 8.3%</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between min-h-[100px]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-400 block tracking-tight">현재 재고(원료)</span>
            <div className="w-7 h-7 bg-slate-50 rounded-full flex items-center justify-center text-slate-500 font-bold shrink-0">📦</div>
          </div>
          <div className="mt-2">
            <h3 className="text-lg font-extrabold text-slate-900 font-sans tracking-tight">
              245,600 <span className="text-xs font-normal text-slate-500">개</span>
            </h3>
            <span className="text-[9px] font-bold text-slate-900 font-mono mt-0.5 block">적정 재고 대비 98%</span>
          </div>
        </div>
      </div>

      {/* 첫 번째 주요 차트 및 실시간 라인 상태 카드 행 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-xs font-bold text-slate-900">시간대별 생산량 추이</h3>
            <div className="flex gap-2 text-[9px] font-semibold text-slate-500">
              <span className="flex items-center gap-1"><span className="w-2 h-0.5 bg-orange-500 inline-block" />금일</span>
              <span className="flex items-center gap-1"><span className="w-2 h-0.5 bg-slate-400 inline-block" />전일</span>
            </div>
          </div>
          <div className="bg-slate-50 rounded-lg p-2 border border-slate-100 flex items-center justify-center h-28">
            <svg viewBox={`0 0 ${prodW} ${prodH}`} className="w-full h-full">
              {[15, 30, 45, 60].map((val) => {
                const y = prodH - prodPad - (val / maxProdVal) * (prodH - prodPad * 2);
                return (
                  <line key={val} x1={prodPad} y1={y} x2={prodW - prodPad} y2={y} stroke="#e2e8f0" strokeWidth="0.5" strokeDasharray="2 2" />
                );
              })}

              <path d={yesterdayD} fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
              {yesterdayPoints.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="2" fill="#94a3b8" />
              ))}

              <path d={todayD} fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              {todayPoints.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="#ffffff" stroke="#f59e0b" strokeWidth="1.5" />
              ))}

              {todayPoints.map((p, i) => (
                <text key={i} x={p.x} y={prodH - 5} textAnchor="middle" className="font-mono text-[7px] fill-slate-400">
                  {productionLineData[i].hour.split(':')[0]}
                </text>
              ))}
            </svg>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-xs font-bold text-slate-900">시간대별 불량률 추이</h3>
            <span className="text-[9px] font-mono text-slate-400">단위 (%)</span>
          </div>
          <div className="bg-slate-50 rounded-lg p-2 border border-slate-100 flex items-center justify-center h-28">
            <svg viewBox="0 0 280 100" className="w-full h-full">
              {[0.5, 1.0, 1.5, 2.0].map((val) => {
                const y = 80 - (val / 2.0) * 60;
                return (
                  <line key={val} x1="20" y1={y} x2="260" y2={y} stroke="#e2e8f0" strokeWidth="0.5" strokeDasharray="2 2" />
                );
              })}

              {defectRateData.map((d, i) => {
                const barW = 12;
                const x = 30 + i * 32;
                const barH = (d.rate / 2.0) * 60;
                const y = 80 - barH;
                return (
                  <g key={i}>
                    <rect x={x} y={y} width={barW} height={barH} fill="#f59e0b" rx="2" />
                    <text x={x + 6} y={y - 3} textAnchor="middle" className="font-mono text-[6.5px] fill-orange-600 font-bold">{d.rate}%</text>
                    <text x={x + 6} y="92" textAnchor="middle" className="font-mono text-[7px] fill-slate-400">{d.hour.split(':')[0]}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-xs font-bold text-slate-900">생산 라인 현황</h3>
            <span className="text-[9px] font-semibold text-slate-400 bg-slate-50 border px-1.5 py-0.5 rounded">전체 라인</span>
          </div>
          <div className="overflow-x-auto h-28">
            <table className="w-full text-left text-[10px]">
              <thead className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <tr>
                  <th className="py-1 px-2">라인</th>
                  <th className="py-1 px-2 text-center">상태</th>
                  <th className="py-1 px-2 text-right">가동률</th>
                  <th className="py-1 px-2 text-right">속도</th>
                  <th className="py-1 px-2">제품</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                <tr>
                  <td className="py-1.5 px-2 font-mono font-bold text-slate-900">LINE 01</td>
                  <td className="py-1.5 px-2 text-center">
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-600"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />운전</span>
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono font-bold">98.5%</td>
                  <td className="py-1.5 px-2 text-right font-mono text-slate-400">450/분</td>
                  <td className="py-1.5 px-2 text-slate-500 font-medium truncate max-w-[80px]">컵라면(매운)</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-mono font-bold text-slate-900">LINE 02</td>
                  <td className="py-1.5 px-2 text-center">
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-600"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />운전</span>
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono font-bold">96.3%</td>
                  <td className="py-1.5 px-2 text-right font-mono text-slate-400">420/분</td>
                  <td className="py-1.5 px-2 text-slate-500 font-medium truncate max-w-[80px]">컵라면(순한)</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-mono font-bold text-slate-900">LINE 03</td>
                  <td className="py-1.5 px-2 text-center">
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-600"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />운전</span>
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono font-bold">94.7%</td>
                  <td className="py-1.5 px-2 text-right font-mono text-slate-400">400/분</td>
                  <td className="py-1.5 px-2 text-slate-500 font-medium truncate max-w-[80px]">컵라면(김치)</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-mono font-bold text-slate-400">LINE 04</td>
                  <td className="py-1.5 px-2 text-center">
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-600"><span className="w-1.5 h-1.5 rounded-full bg-amber-500" />점검</span>
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono text-slate-400">-</td>
                  <td className="py-1.5 px-2 text-right font-mono text-slate-400">-</td>
                  <td className="py-1.5 px-2 text-slate-400">-</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-mono font-bold text-slate-400">LINE 05</td>
                  <td className="py-1.5 px-2 text-center">
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-rose-600"><span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />정지</span>
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono text-slate-400">-</td>
                  <td className="py-1.5 px-2 text-right font-mono text-slate-400">-</td>
                  <td className="py-1.5 px-2 text-slate-400">-</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* 두 번째 줄: 진행 중 작업지시, 최근 생산 LOT, 설비 알람 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-bold text-slate-900">진행 중 작업 지시</h3>
            <span className="text-[9px] text-slate-400 font-mono font-semibold">Live Queue</span>
          </div>
          <div className="overflow-x-auto h-[160px]">
            <table className="w-full text-left text-[10px]">
              <thead className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <tr>
                  <th className="py-1.5 px-2">작업지시번호</th>
                  <th className="py-1.5 px-2">제품명</th>
                  <th className="py-1.5 px-2">라인</th>
                  <th className="py-1.5 px-2 text-right">지시 / 생산</th>
                  <th className="py-1.5 px-2 text-center">진행률</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-2 px-2 font-mono font-bold text-slate-900">WO-250521-001</td>
                  <td className="py-2 px-2 font-medium">컵라면 (매운맛)</td>
                  <td className="py-2 px-2 font-mono font-semibold text-slate-500">LINE 01</td>
                  <td className="py-2 px-2 text-right font-mono">10만 / <span className="text-amber-600 font-bold">4.5만</span></td>
                  <td className="py-2 px-2">
                    <div className="flex items-center gap-1">
                      <div className="flex-1 bg-slate-100 h-1 rounded overflow-hidden w-12 border border-slate-200">
                        <div className="bg-orange-500 h-full rounded" style={{ width: '45%' }} />
                      </div>
                      <span className="font-mono font-bold text-[8.5px] text-orange-600">45%</span>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-2 font-mono font-bold text-slate-900">WO-250521-002</td>
                  <td className="py-2 px-2 font-medium">컵라면 (순한맛)</td>
                  <td className="py-2 px-2 font-mono font-semibold text-slate-500">LINE 02</td>
                  <td className="py-2 px-2 text-right font-mono">8만 / <span className="text-amber-600 font-bold">2.2만</span></td>
                  <td className="py-2 px-2">
                    <div className="flex items-center gap-1">
                      <div className="flex-1 bg-slate-100 h-1 rounded overflow-hidden w-12 border border-slate-200">
                        <div className="bg-orange-500 h-full rounded" style={{ width: '28%' }} />
                      </div>
                      <span className="font-mono font-bold text-[8.5px] text-orange-600">28%</span>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-2 font-mono font-bold text-slate-900">WO-250521-003</td>
                  <td className="py-2 px-2 font-medium">컵라면 (김치맛)</td>
                  <td className="py-2 px-2 font-mono font-semibold text-slate-500">LINE 03</td>
                  <td className="py-2 px-2 text-right font-mono">6만 / <span className="text-amber-600 font-bold">5.0만</span></td>
                  <td className="py-2 px-2">
                    <div className="flex items-center gap-1">
                      <div className="flex-1 bg-slate-100 h-1 rounded overflow-hidden w-12 border border-slate-200">
                        <div className="bg-orange-500 h-full rounded" style={{ width: '84%' }} />
                      </div>
                      <span className="font-mono font-bold text-[8.5px] text-orange-600">84%</span>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-2 font-mono font-bold text-slate-400">WO-250521-004</td>
                  <td className="py-2 px-2 text-slate-400 font-medium">컵라면 (매운맛)</td>
                  <td className="py-2 px-2 font-mono font-semibold text-slate-400">LINE 05</td>
                  <td className="py-2 px-2 text-right font-mono text-slate-400">10만 / 0</td>
                  <td className="py-2 px-2">
                    <span className="text-[9px] text-slate-400 bg-slate-50 border px-1 py-0.2 rounded">대기</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-bold text-slate-900">최근 생산 LOT</h3>
            <span className="text-[9px] text-slate-400 font-mono font-semibold">Trace Log</span>
          </div>
          <div className="overflow-x-auto h-[160px]">
            <table className="w-full text-left text-[10px]">
              <thead className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <tr>
                  <th className="py-1.5 px-2">LOT 번호</th>
                  <th className="py-1.5 px-2">제품명</th>
                  <th className="py-1.5 px-2">라인</th>
                  <th className="py-1.5 px-2 text-right">생산수량</th>
                  <th className="py-1.5 px-2">생산일시</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-2.5 px-2 font-mono font-bold text-slate-900">LOT250521-05</td>
                  <td className="py-2.5 px-2 font-medium">컵라면 (매운맛)</td>
                  <td className="py-2.5 px-2 font-mono font-semibold text-slate-500">LINE 01</td>
                  <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-800">10,200</td>
                  <td className="py-2.5 px-2 font-mono text-slate-400">05-21 14:12</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-2 font-mono font-bold text-slate-900">LOT250521-04</td>
                  <td className="py-2.5 px-2 font-medium">컵라면 (순한맛)</td>
                  <td className="py-2.5 px-2 font-mono font-semibold text-slate-500">LINE 02</td>
                  <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-800">9,600</td>
                  <td className="py-2.5 px-2 font-mono text-slate-400">05-21 14:02</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-2 font-mono font-bold text-slate-900">LOT250521-03</td>
                  <td className="py-2.5 px-2 font-medium">컵라면 (김치맛)</td>
                  <td className="py-2.5 px-2 font-mono font-semibold text-slate-500">LINE 03</td>
                  <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-800">10,200</td>
                  <td className="py-2.5 px-2 font-mono text-slate-400">05-21 13:54</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-2 font-mono font-bold text-slate-900">LOT250521-02</td>
                  <td className="py-2.5 px-2 font-medium">컵라면 (순한맛)</td>
                  <td className="py-2.5 px-2 font-mono font-semibold text-slate-500">LINE 02</td>
                  <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-800">9,800</td>
                  <td className="py-2.5 px-2 font-mono text-slate-400">05-21 13:41</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
              <span>설비 알람</span>
            </h3>
            <span className="text-[9px] text-slate-400 font-mono font-semibold">Real-time Warning</span>
          </div>
          <div className="overflow-x-auto h-[160px]">
            <table className="w-full text-left text-[10px]">
              <thead className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <tr>
                  <th className="py-1.5 px-2">발생시간</th>
                  <th className="py-1.5 px-2">라인</th>
                  <th className="py-1.5 px-2">설비명</th>
                  <th className="py-1.5 px-2">알람 내용</th>
                  <th className="py-1.5 px-2 text-center">조치</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr className={checkedAlarms[1] ? 'opacity-50' : ''}>
                  <td className="py-2 px-2 font-mono text-slate-500">14:32:21</td>
                  <td className="py-2 px-2 font-mono font-semibold text-red-600">LINE 03</td>
                  <td className="py-2 px-2 font-semibold">충진기</td>
                  <td className="py-2 px-2 text-rose-600 font-medium">필름 없음</td>
                  <td className="py-2 px-2 text-center">
                    <button
                      onClick={() => toggleAlarm(1)}
                      className={`px-1.5 py-0.5 text-[8.5px] font-bold rounded cursor-pointer ${
                        checkedAlarms[1]
                          ? 'bg-slate-100 border border-slate-200 text-slate-500'
                          : 'bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100'
                      }`}
                    >
                      {checkedAlarms[1] ? '완료' : '이력확인'}
                    </button>
                  </td>
                </tr>
                <tr className={checkedAlarms[2] ? 'opacity-50' : ''}>
                  <td className="py-2 px-2 font-mono text-slate-500">14:21:10</td>
                  <td className="py-2 px-2 font-mono font-semibold text-red-600">LINE 04</td>
                  <td className="py-2 px-2 font-semibold">포장기</td>
                  <td className="py-2 px-2 text-rose-600 font-medium">실링 온도 이상</td>
                  <td className="py-2 px-2 text-center">
                    <button
                      onClick={() => toggleAlarm(2)}
                      className={`px-1.5 py-0.5 text-[8.5px] font-bold rounded cursor-pointer ${
                        checkedAlarms[2]
                          ? 'bg-slate-100 border border-slate-200 text-slate-500'
                          : 'bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100'
                      }`}
                    >
                      {checkedAlarms[2] ? '완료' : '이력확인'}
                    </button>
                  </td>
                </tr>
                <tr className={checkedAlarms[3] ? 'opacity-50' : ''}>
                  <td className="py-2 px-2 font-mono text-slate-500">14:05:42</td>
                  <td className="py-2 px-2 font-mono font-semibold text-amber-600">LINE 02</td>
                  <td className="py-2 px-2 font-semibold">계량기</td>
                  <td className="py-2 px-2 text-amber-600 font-medium">계량 불량</td>
                  <td className="py-2 px-2 text-center">
                    <button
                      onClick={() => toggleAlarm(3)}
                      className={`px-1.5 py-0.5 text-[8.5px] font-bold rounded cursor-pointer ${
                        checkedAlarms[3]
                          ? 'bg-slate-100 border border-slate-200 text-slate-500'
                          : 'bg-indigo-50 border border-indigo-200 text-indigo-600 hover:bg-indigo-100'
                      }`}
                    >
                      {checkedAlarms[3] ? '완료' : '확인'}
                    </button>
                  </td>
                </tr>
                <tr className={checkedAlarms[4] ? 'opacity-50' : ''}>
                  <td className="py-2 px-2 font-mono text-slate-500">13:58:11</td>
                  <td className="py-2 px-2 font-mono font-semibold text-slate-500">LINE 01</td>
                  <td className="py-2 px-2 font-semibold">컨베이어</td>
                  <td className="py-2 px-2 text-slate-600 font-medium">모터 과부하</td>
                  <td className="py-2 px-2 text-center">
                    <button
                      onClick={() => toggleAlarm(4)}
                      className={`px-1.5 py-0.5 text-[8.5px] font-bold rounded cursor-pointer ${
                        checkedAlarms[4]
                          ? 'bg-slate-100 border border-slate-200 text-slate-500'
                          : 'bg-indigo-50 border border-indigo-200 text-indigo-600 hover:bg-indigo-100'
                      }`}
                    >
                      {checkedAlarms[4] ? '완료' : '확인'}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* 세 번째 줄: 자재 재고 현황, 품질 검사 현황, 출하 현황, 공지사항 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-bold text-slate-900">자재 재고 현황</h3>
            <span className="text-[9px] text-slate-400 font-mono font-semibold">BOM Stock</span>
          </div>
          <div className="overflow-x-auto h-[160px]">
            <table className="w-full text-left text-[10px]">
              <thead className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <tr>
                  <th className="py-1 px-1.5">자재코드</th>
                  <th className="py-1 px-1.5">자재명</th>
                  <th className="py-1 px-1.5 text-right">현재고</th>
                  <th className="py-1 px-1.5">단위</th>
                  <th className="py-1 px-1.5 text-center">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-1.5 px-1.5 font-mono text-slate-500">MAT-001</td>
                  <td className="py-1.5 px-1.5 font-semibold">면</td>
                  <td className="py-1.5 px-1.5 text-right font-mono font-bold text-slate-900">12,450</td>
                  <td className="py-1.5 px-1.5 font-mono text-slate-400">ea</td>
                  <td className="py-1.5 px-1.5 text-center">
                    <span className="inline-block px-1 py-0.2 rounded text-[8.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-150">정상</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 px-1.5 font-mono text-slate-500">MAT-002</td>
                  <td className="py-1.5 px-1.5 font-semibold">스프</td>
                  <td className="py-1.5 px-1.5 text-right font-mono font-bold text-slate-900">8,350</td>
                  <td className="py-1.5 px-1.5 font-mono text-slate-400">ea</td>
                  <td className="py-1.5 px-1.5 text-center">
                    <span className="inline-block px-1 py-0.2 rounded text-[8.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-150">정상</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 px-1.5 font-mono text-slate-500">MAT-003</td>
                  <td className="py-1.5 px-1.5 font-semibold">용기</td>
                  <td className="py-1.5 px-1.5 text-right font-mono font-bold text-slate-900">15,200</td>
                  <td className="py-1.5 px-1.5 font-mono text-slate-400">ea</td>
                  <td className="py-1.5 px-1.5 text-center">
                    <span className="inline-block px-1 py-0.2 rounded text-[8.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-150">정상</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 px-1.5 font-mono text-slate-500">MAT-005</td>
                  <td className="py-1.5 px-1.5 font-semibold">김치토핑</td>
                  <td className="py-1.5 px-1.5 text-right font-mono font-bold text-orange-600">3,200</td>
                  <td className="py-1.5 px-1.5 font-mono text-slate-400">kg</td>
                  <td className="py-1.5 px-1.5 text-center">
                    <span className="inline-block px-1 py-0.2 rounded text-[8.5px] font-bold bg-orange-50 text-orange-700 border border-orange-150 animate-pulse">주의</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-xs font-bold text-slate-900">품질 검사 현황</h3>
            <span className="text-[9px] text-slate-400 font-mono font-semibold">QA Stats</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-18 h-18 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="4" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="4"
                        strokeDasharray="97.1 2.9" strokeDashoffset="0" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="4"
                        strokeDasharray="1.8 98.2" strokeDashoffset="-97.1" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ef4444" strokeWidth="4"
                        strokeDasharray="1.1 98.9" strokeDashoffset="-98.9" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[7px] text-slate-400 block font-semibold leading-none">총 검사</span>
                <span className="text-[9px] font-extrabold text-slate-800 font-sans mt-0.5 leading-none">2,450건</span>
              </div>
            </div>

            <div className="space-y-1.5 text-[9px] flex-1">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5 text-slate-500 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />정상</span>
                <span className="font-mono font-bold text-slate-800">2,380건 (97.1%)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5 text-slate-500 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-amber-500" />주의</span>
                <span className="font-mono font-bold text-amber-600">45건 (1.8%)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5 text-slate-500 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" />불량</span>
                <span className="font-mono font-bold text-rose-600">25건 (1.1%)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-bold text-slate-900">출하 현황</h3>
            <span className="text-[9px] text-slate-400 font-mono font-semibold">Ship Logs</span>
          </div>
          <div className="overflow-x-auto h-[120px]">
            <table className="w-full text-left text-[9.5px]">
              <thead className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <tr>
                  <th className="py-1 px-1.5">출하번호</th>
                  <th className="py-1 px-1.5">제품명</th>
                  <th className="py-1 px-1.5 text-right">수량</th>
                  <th className="py-1 px-1.5">일시</th>
                  <th className="py-1 px-1.5 text-center">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-1.5 px-1.5 font-mono text-slate-500">SH-250521-05</td>
                  <td className="py-1.5 px-1.5 font-semibold">컵라면 (매운)</td>
                  <td className="py-1.5 px-1.5 text-right font-mono">20,000</td>
                  <td className="py-1.5 px-1.5 font-mono text-slate-400">05-21</td>
                  <td className="py-1.5 px-1.5 text-center">
                    <span className="inline-block px-1 py-0.2 rounded text-[8px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-150">완료</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 px-1.5 font-mono text-slate-500">SH-250521-04</td>
                  <td className="py-1.5 px-1.5 font-semibold">컵라면 (순한)</td>
                  <td className="py-1.5 px-1.5 text-right font-mono">15,000</td>
                  <td className="py-1.5 px-1.5 font-mono text-slate-400">05-21</td>
                  <td className="py-1.5 px-1.5 text-center">
                    <span className="inline-block px-1 py-0.2 rounded text-[8px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-150">완료</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 px-1.5 font-mono text-slate-500">SH-250521-03</td>
                  <td className="py-1.5 px-1.5 font-semibold">컵라면 (김치)</td>
                  <td className="py-1.5 px-1.5 text-right font-mono">10,000</td>
                  <td className="py-1.5 px-1.5 font-mono text-slate-400">05-21</td>
                  <td className="py-1.5 px-1.5 text-center">
                    <span className="inline-block px-1 py-0.2 rounded text-[8px] font-bold bg-orange-50 text-orange-700 border border-orange-150 animate-pulse">배송중</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2.5">
              <h3 className="text-xs font-bold text-slate-900">공지사항</h3>
              <span className="text-[9px] text-slate-400 font-mono">Notice board</span>
            </div>
            <div className="space-y-1.5 text-[10px]">
              <div className="flex items-center gap-2 p-1 hover:bg-slate-50 rounded cursor-pointer truncate">
                <span className="text-[8.5px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-1 rounded shrink-0">일반</span>
                <span className="text-slate-700 font-medium truncate">설비 정기 안전 정비 점검 일정 배포 안내</span>
              </div>
              <div className="flex items-center gap-2 p-1 hover:bg-slate-50 rounded cursor-pointer truncate">
                <span className="text-[8.5px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-1 rounded shrink-0">주의</span>
                <span className="text-rose-600 font-bold truncate">여름철 고온 환경 원부자재 보관 수칙 엄수</span>
              </div>
              <div className="flex items-center gap-2 p-1 hover:bg-slate-50 rounded cursor-pointer truncate">
                <span className="text-[8.5px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-1 rounded shrink-0">공지</span>
                <span className="text-slate-700 font-medium truncate">2026년도 6월 라인 생산 목표치 배정 및 가동 계획</span>
              </div>
              <div className="flex items-center gap-2 p-1 hover:bg-slate-50 rounded cursor-pointer truncate">
                <span className="text-[8.5px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-1 rounded shrink-0">일반</span>
                <span className="text-slate-700 font-medium truncate">HACCP 안전성 확보를 위한 위생 수동 센서 보정법</span>
              </div>
            </div>
          </div>
        </div>

      </div>
  </div>
  );
}