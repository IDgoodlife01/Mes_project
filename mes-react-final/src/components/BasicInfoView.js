import React, { useState } from 'react';
import { Info, Settings, ShieldCheck } from 'lucide-react';

export default function BasicInfoView() {
  const [activeSubTab, setActiveSubTab] = useState('products'); // products, lines, standards

  const productMaster = [
    { code: 'FP-RAMEN-01', name: '프리미엄 컵라면 (매운맛)', pack: '100개 / 박스', weight: '120g', storage: '상온 보관' },
    { code: 'FP-RICE-02', name: '즉석 햅쌀밥 (210g)', pack: '48개 / 박스', weight: '210g', storage: '상온 보관' },
    { code: 'FP-TTEOK-03', name: '매콤달콤 즉석 떡볶이', pack: '36개 / 박스', weight: '150g', storage: '냉장 보관' }
  ];

  const lineMaster = [
    { code: 'LINE 01', name: '1호 고속 배합 충진 라인', speed: '450개/분', cap: '300,000개/일', manager: '김철수 주임' },
    { code: 'LINE 02', name: '2호 자동 배합 살균 라인', speed: '420개/분', cap: '250,000개/일', manager: '박민우 대리' },
    { code: 'LINE 03', name: '3호 HACCP 위생 포장 라인', speed: '400개/분', cap: '200,000개/일', manager: '이지은 주임' },
    { code: 'LINE 04', name: '4호 예비 열풍 밀봉 라인', speed: '350개/분', cap: '180,000개/일', manager: '시스템 자동' },
    { code: 'LINE 05', name: '5호 외곽 레이저 각인 라인', speed: '500개/분', cap: '350,000개/일', manager: '최대호 대리' }
  ];

  const hygieneStandards = [
    { target: '공장 작업장 내부 청정도', standard: '10,000 Class 이하 (HACCP 표준)', method: '자동 헤파필터 차압 모니터링', period: '실시간 자동 측정' },
    { target: '근무자 손/화학 세척 오염도', standard: '100 RLU 이하', method: 'ATP 간이 오염도 측정기 테스팅', period: '교대조 투입 전 전원 1회' },
    { target: '출입 에어샤워 먼지 제거시간', standard: '15초 이상 유지 필수', method: '인터락 센서 자동 카운트 락', period: '출입구 출입 시 전수' },
    { target: 'HACCP 금속 검출기 감도', standard: 'Fe φ1.0mm, SUS φ2.0mm 이상', method: '표준 시험편 수동 검증 테스트', period: '매 교대 가동 시작 시 1회' }
  ];

  return (
    <div className="space-y-6">
      {/* 서브 탭 헤더 */}
      <div className="flex border-b border-slate-200 gap-1 bg-white p-1 rounded-xl w-fit border shadow-xs">
        <button 
          onClick={() => setActiveSubTab('products')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'products' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          품목 기준 정보
        </button>
        <button 
          onClick={() => setActiveSubTab('lines')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'lines' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          생산 라인 정보
        </button>
        <button 
          onClick={() => setActiveSubTab('standards')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'standards' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          위생 / 안전 기준
        </button>
      </div>

      {activeSubTab === 'products' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2">
            <Settings size={16} className="text-amber-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">완제품 마스터 기준 대장</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">RamMura 즉석식품 푸드텍 스마트 가동 완제품 규격 사양</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">완제품 코드</th>
                  <th className="py-3 px-4">제품명</th>
                  <th className="py-3 px-4">표준 포장 단위</th>
                  <th className="py-3 px-4">단품 표준 중량</th>
                  <th className="py-3 px-4">권장 보관 조건</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {productMaster.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{item.code}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{item.name}</td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">{item.pack}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">{item.weight}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-500">{item.storage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'lines' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2">
            <Info size={16} className="text-amber-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">생산 설비 라인 마스터 규격</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">공장 내부 가용 생산 기계 라인의 정격 속도 및 일일 생산 한계 캐파</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">라인 코드</th>
                  <th className="py-3 px-4">라인명</th>
                  <th className="py-3 px-4 text-right">정격 가동 속도</th>
                  <th className="py-3 px-4 text-right">최대 일일 생산 케파</th>
                  <th className="py-3 px-4">라인 책임 관리자</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {lineMaster.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{item.code}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{item.name}</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-emerald-600">{item.speed}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900">{item.cap}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-600">{item.manager}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'standards' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2">
            <ShieldCheck size={16} className="text-amber-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">공장 위생 &amp; 안전 관리 규정</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">HACCP 스마트 인증 보존을 위해 상시 유지 및 자동 인터락 작동 기준 수치</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">점검 대상</th>
                  <th className="py-3 px-4">표준 법적 임계 한계값</th>
                  <th className="py-3 px-4">사용 검증 장치 및 방법</th>
                  <th className="py-3 px-4">측정 빈도 / 교정 주기</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {hygieneStandards.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                    <td className="py-3.5 px-4 font-bold text-slate-800">{item.target}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-rose-600">{item.standard}</td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">{item.method}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-500">{item.period}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
