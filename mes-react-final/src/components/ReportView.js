import React, { useState } from 'react';
import { Search, Download, TrendingUp, HelpCircle } from 'lucide-react';

export default function ReportView() {
  const [activeSubTab, setActiveSubTab] = useState('production'); // production, quality, facility, material
  const [startDate, setStartDate] = useState('2025-05-01');
  const [endDate, setEndDate] = useState('2025-05-21');

  // 가상 대형 데이터셋 - 일자별 생산 현황 리스트 (차트 렌더링용)
  const chartData = [
    { day: '05-01', qty: 45000 },
    { day: '05-03', qty: 48000 },
    { day: '05-05', qty: 38000 },
    { day: '05-07', qty: 52000 },
    { day: '05-09', qty: 55000 },
    { day: '05-11', qty: 49000 },
    { day: '05-13', qty: 58000 },
    { day: '05-15', qty: 62000 },
    { day: '05-17', qty: 56000 },
    { day: '05-19', qty: 65000 },
    { day: '05-21', qty: 68000 }
  ];

  // SVG 차트 좌표 계산용
  const maxQty = 80000;
  const width = 600;
  const height = 180;
  const padding = 30;

  // 차트 선 데이터 계산
  const points = chartData.map((d, index) => {
    const x = padding + (index * (width - padding * 2)) / (chartData.length - 1);
    const y = height - padding - (d.qty / maxQty) * (height - padding * 2);
    return { x, y, day: d.day, qty: d.qty };
  });

  const pathD = points.length > 0 
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
    : '';

  return (
    <div className="space-y-6">
      {/* 서브 탭 헤더 */}
      <div className="flex border-b border-slate-200 gap-1 bg-white p-1 rounded-xl w-fit border shadow-xs">
        <button 
          onClick={() => setActiveSubTab('production')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'production' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          생산 리포트
        </button>
        <button 
          onClick={() => setActiveSubTab('quality')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'quality' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          품질 리포트
        </button>
        <button 
          onClick={() => setActiveSubTab('facility')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'facility' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          설비 리포트
        </button>
        <button 
          onClick={() => setActiveSubTab('material')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'material' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          자재 리포트
        </button>
      </div>

      {/* 필터 바 */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-end gap-3 flex-1 max-w-md">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">기간</label>
              <div className="flex gap-2 items-center">
                <input 
                  type="date" 
                  value={startDate} 
                  onChange={(e) => setStartDate(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:border-amber-500" 
                />
                <span className="text-slate-400 text-xs">~</span>
                <input 
                  type="date" 
                  value={endDate} 
                  onChange={(e) => setEndDate(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:border-amber-500" 
                />
              </div>
            </div>
            <button className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs py-2 px-5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95">
              <Search size={13} />
              <span>조회</span>
            </button>
          </div>

          <button className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95">
            <Download size={13} />
            <span>엑셀 다운로드</span>
          </button>
        </div>
      </div>

      {/* 종합 현황 핵심 수치 지표 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 block tracking-wider uppercase">총 누적 생산량</span>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className="text-2xl font-extrabold text-slate-900 font-sans">1,245,300</span>
            <span className="text-xs text-slate-500">개</span>
            <span className="text-emerald-600 text-xs font-semibold font-mono ml-auto">전일 대비 ▲ 8.7%</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 block tracking-wider uppercase">평균 설비 가동 수율</span>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className="text-2xl font-extrabold text-slate-900 font-sans">95.4</span>
            <span className="text-xs text-slate-500">%</span>
            <span className="text-emerald-600 text-xs font-semibold font-mono ml-auto">전일 대비 ▲ 2.1%</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 block tracking-wider uppercase">전산 감지 불량률</span>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className="text-2xl font-extrabold text-slate-900 font-sans">0.72</span>
            <span className="text-xs text-slate-500">%</span>
            <span className="text-emerald-600 text-xs font-semibold font-mono ml-auto">전일 대비 ▼ 0.16%</span>
          </div>
        </div>
      </div>

      {/* 생산 그래프 메인 패널 */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp size={16} className="text-amber-500" />
              <span>일자별 완제품 생산 추이 분석 그래프</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">선택한 날짜 간격 동안의 일일 합격 완제품 입하 Qty 변화량 리포트</p>
          </div>
          <span className="text-[11px] font-mono text-slate-400">단위: 개</span>
        </div>

        {/* 대형 인터랙티브 SVG 차트 */}
        <div className="relative w-full overflow-hidden bg-slate-50 rounded-xl border border-slate-100 p-2 sm:p-4">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
            {/* 그리드 가로선 및 라벨 */}
            {[0, 20000, 40000, 60000, 80000].map((val) => {
              const y = height - padding - (val / maxQty) * (height - padding * 2);
              return (
                <g key={val}>
                  <line 
                    x1={padding} 
                    y1={y} 
                    x2={width - padding} 
                    y2={y} 
                    stroke="#e2e8f0" 
                    strokeWidth="1" 
                    strokeDasharray="3 3" 
                  />
                  <text 
                    x={padding - 5} 
                    y={y + 3} 
                    textAnchor="end" 
                    className="font-mono text-[8px] fill-slate-400"
                  >
                    {val >= 1000 ? `${val / 1000}K` : val}
                  </text>
                </g>
              );
            })}

            {/* 영역 그라데이션 채우기 */}
            <defs>
              <linearGradient id="reportGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* 그라데이션 영역 */}
            {areaD && <path d={areaD} fill="url(#reportGrad)" />}

            {/* 메인 꺾은선 */}
            {pathD && (
              <path 
                d={pathD} 
                fill="none" 
                stroke="#f59e0b" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
            )}

            {/* 데이터 포인트 점 */}
            {points.map((p, i) => (
              <g key={i}>
                <circle 
                  cx={p.x} 
                  cy={p.y} 
                  r="4" 
                  fill="#ffffff" 
                  stroke="#f59e0b" 
                  strokeWidth="2.5" 
                />
                <circle 
                  cx={p.x} 
                  cy={p.y} 
                  r="8" 
                  fill="#f59e0b" 
                  fillOpacity="0.0" 
                  className="cursor-pointer hover:fill-opacity-15 transition-all"
                >
                  <title>{p.day}: {p.qty.toLocaleString()} 개</title>
                </circle>
              </g>
            ))}

            {/* X축 일자 라벨 */}
            {points.map((p, i) => (
              <text 
                key={i} 
                x={p.x} 
                y={height - 10} 
                textAnchor="middle" 
                className="font-mono text-[8px] fill-slate-400"
              >
                {p.day}
              </text>
            ))}
          </svg>
        </div>

        <div className="mt-4 p-3 bg-amber-50/50 border border-amber-100 rounded-lg text-[10px] text-amber-800 flex items-start gap-2 leading-relaxed">
          <HelpCircle size={13} className="text-amber-600 shrink-0 mt-0.5" />
          <span>본 보고서 통계 및 꺾은선 차트는 설비 PLC 로깅 장치와 원자재 출고 Backflushing 시퀀스를 전산 대조하여 가결산된 정밀 성적 명세입니다.</span>
        </div>
      </div>
    </div>
  );
}
