import React, { useState, useEffect } from 'react';
import { Search, ShieldAlert, CheckCircle2, AlertTriangle, XCircle, Plus, X } from 'lucide-react';
import { MesApi } from '../api/MesApi';

export default function QualityView() {
  const [activeSubTab, setActiveSubTab] = useState('status'); // status, standard, defectHistory
  const [startDate, setStartDate] = useState('2026-07-01');
  const [endDate, setEndDate] = useState('2026-07-15');

  // 데이터 상태 관리
  const [inspections, setInspections] = useState([]);
  const [standards, setStandards] = useState([]);
  const [defects, setDefects] = useState([]);
  const [loading, setLoading] = useState(true);

  // 모달 제어 상태
  const [showAddInspectModal, setShowAddInspectModal] = useState(false);
  const [showAddStandardModal, setShowAddStandardModal] = useState(false);
  const [showAddDefectModal, setShowAddDefectModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // 1) 검사 기록 등록 폼 상태
  const [inspectLine, setInspectLine] = useState('LINE 01');
  const [inspectName, setInspectName] = useState('프리미엄 컵라면 (매운맛)');
  const [inspectQty, setInspectQty] = useState('');
  const [inspectGoodQty, setInspectGoodQty] = useState('');
  const [inspectResult, setInspectResult] = useState('PASS');

  // 2) 검사 기준서 등록 폼 상태
  const [stdTarget, setStdTarget] = useState('');
  const [stdSpec, setStdSpec] = useState('');
  const [stdMethod, setStdMethod] = useState('');
  const [stdFrequency, setStdFrequency] = useState('');

  // 3) 불량 이력 조치 등록 폼 상태
  const [defectLot, setDefectLot] = useState('');
  const [defectName, setDefectName] = useState('프리미엄 컵라면 (매운맛)');
  const [defectType, setDefectType] = useState('밀봉 상태 미흡');
  const [defectQty, setDefectQty] = useState('');
  const [defectCost, setDefectCost] = useState('');
  const [defectAction, setDefectAction] = useState('');

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [ins, stds, defs] = await Promise.all([
        MesApi.getInspections(),
        MesApi.getQualityStandards(),
        MesApi.getDefects()
      ]);
      setInspections(ins || []);
      setStandards(stds || []);
      setDefects(defs || []);
    } catch (e) {
      console.error('품질 데이터 연동 실패:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleSearch = () => {
    loadAllData();
  };

  // 1) 신규 검사 기록 등록 제출
  const handleSubmitInspect = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!inspectQty || !inspectGoodQty) {
      setErrorMsg('검사 수량 및 양품 수량을 기재해 주세요.');
      return;
    }
    if (Number(inspectGoodQty) > Number(inspectQty)) {
      setErrorMsg('양품 수량이 총 검사 수량보다 많을 수 없습니다.');
      return;
    }
    try {
      await MesApi.createInspection({
        line: inspectLine,
        name: inspectName,
        inspectQty: Number(inspectQty),
        goodQty: Number(inspectGoodQty),
        result: inspectResult
      });
      setShowAddInspectModal(false);
      setInspectQty('');
      setInspectGoodQty('');
      loadAllData();
    } catch (e) {
      setErrorMsg('검사 기록 전산 등록 중 에러 발생');
    }
  };

  // 2) 신규 검사 기준 등록 제출
  const handleSubmitStandard = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!stdTarget || !stdSpec) {
      setErrorMsg('대상 품목 및 규격을 적어주세요.');
      return;
    }
    try {
      await MesApi.createQualityStandard({
        target: stdTarget,
        spec: stdSpec,
        method: stdMethod,
        frequency: stdFrequency
      });
      setShowAddStandardModal(false);
      setStdTarget('');
      setStdSpec('');
      setStdMethod('');
      setStdFrequency('');
      loadAllData();
    } catch (e) {
      setErrorMsg('검사 기준서 등록 중 에러 발생');
    }
  };

  // 3) 신규 불량 이력 조치 제출
  const handleSubmitDefect = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!defectLot || !defectQty) {
      setErrorMsg('대상 LOT 및 불량 수량을 기재해 주세요.');
      return;
    }
    try {
      await MesApi.createDefect({
        lot: defectLot,
        name: defectName,
        defectType: defectType,
        qty: Number(defectQty),
        cost: defectCost,
        action: defectAction
      });
      setShowAddDefectModal(false);
      setDefectLot('');
      setDefectQty('');
      setDefectCost('');
      setDefectAction('');
      loadAllData();
    } catch (e) {
      setErrorMsg('불량 이력 전산 등록 중 에러 발생');
    }
  };

  return (
    <div className="space-y-6">
      {/* 서브 탭 헤더 */}
      <div className="flex border-b border-slate-200 gap-1 bg-white p-1 rounded-xl w-fit border shadow-xs">
        <button 
          onClick={() => setActiveSubTab('status')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'status' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          검사 현황
        </button>
        <button 
          onClick={() => setActiveSubTab('standard')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'standard' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          검사 기준
        </button>
        <button 
          onClick={() => setActiveSubTab('defectHistory')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'defectHistory' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          불량 이력
        </button>
      </div>

      {activeSubTab === 'status' && (
        <>
          {/* 기간 필터 */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex-1 min-w-[200px] max-w-md">
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">기간</label>
                <div className="flex gap-2 items-center">
                  <input 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-all" 
                  />
                  <span className="text-slate-400 text-xs">~</span>
                  <input 
                    type="date" 
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-all" 
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowAddInspectModal(true)}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <Plus size={13} />
                  <span>검사기록 등록</span>
                </button>
                <button 
                  onClick={handleSearch}
                  className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs py-2 px-6 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  <Search size={13} />
                  <span>조회</span>
                </button>
              </div>
            </div>
          </div>

          {/* 메인 테이블 */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">검사 현황 목록</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">원자재 수입 검사, 라인 중간 검사, 포장 완제품 최종 품질 합격 판정 현황</p>
            </div>
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-8 text-center text-xs font-mono text-slate-400">품질 검사 수치 연동 중...</div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">검사일시</th>
                      <th className="py-3 px-4">라인</th>
                      <th className="py-3 px-4">제품명</th>
                      <th className="py-3 px-4 text-right">검사수량</th>
                      <th className="py-3 px-4 text-right">양품수량</th>
                      <th className="py-3 px-4 text-right">불량수량</th>
                      <th className="py-3 px-4 text-right">불량률</th>
                      <th className="py-3 px-4 text-center">판정</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {inspections.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-8 text-center text-slate-400">품질 검수 현황 기록이 존재하지 않습니다.</td>
                      </tr>
                    ) : (
                      inspections.map((item, idx) => {
                        let resultBadge = '';
                        if (item.result === 'PASS') resultBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                        if (item.result === 'WARN') resultBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                        if (item.result === 'FAIL') resultBadge = 'bg-rose-50 text-rose-700 border-rose-200';

                        const resultText = item.result === 'PASS' ? '합격' : item.result === 'WARN' ? '주의' : '불합격';

                        return (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                            <td className="py-3.5 px-4 font-mono text-slate-500">{item.time}</td>
                            <td className="py-3.5 px-4 font-semibold text-slate-800">{item.line}</td>
                            <td className="py-3.5 px-4 font-medium text-slate-700">{item.name}</td>
                            <td className="py-3.5 px-4 text-right font-mono font-medium">{item.inspectQty.toLocaleString()}</td>
                            <td className="py-3.5 px-4 text-right font-mono text-emerald-600 font-semibold">{item.goodQty.toLocaleString()}</td>
                            <td className="py-3.5 px-4 text-right font-mono text-rose-600">{item.defectQty.toLocaleString()}</td>
                            <td className="py-3.5 px-4 text-right font-mono text-rose-500 font-semibold">{item.defectRate}</td>
                            <td className="py-3.5 px-4 text-center">
                              <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-md border ${resultBadge}`}>
                                {resultText}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}

      {activeSubTab === 'standard' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <div>
              <h3 className="text-sm font-bold text-slate-900">식품위생 (HACCP) 품질 기준서</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">안전한 고품질 즉석식품 공급을 위한 표준 원부자재 및 배합 위생 한계값 기준</p>
            </div>
            <button 
              onClick={() => setShowAddStandardModal(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <Plus size={13} />
              <span>기준 추가</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-xs font-mono text-slate-400">품질 기준 전산 수신 중...</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">대상 품목</th>
                    <th className="py-3 px-4">검사 한계 한계 규격</th>
                    <th className="py-3 px-4">사용 설비 / 검사 방법</th>
                    <th className="py-3 px-4">검사 주기</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {standards.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                      <td className="py-3.5 px-4 font-bold text-slate-800">{item.target}</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-amber-600">{item.spec}</td>
                      <td className="py-3.5 px-4 text-slate-600">{item.method}</td>
                      <td className="py-3.5 px-4 font-medium text-slate-500">{item.frequency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'defectHistory' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldAlert className="text-rose-500" size={16} />
                <span>HACCP 이상 감지 및 조치 이력 대장</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">제품 불량 또는 금속 검출 등 비상 가동 정지 시 오퍼레이터의 정비 조치 내역</p>
            </div>
            <button 
              onClick={() => setShowAddDefectModal(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <Plus size={13} />
              <span>불량/이상 조치 등록</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-xs font-mono text-slate-400">이상 감지 로그 추출 중...</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">발생일자</th>
                    <th className="py-3 px-4">생산 LOT</th>
                    <th className="py-3 px-4">제품명</th>
                    <th className="py-3 px-4">불량 유형</th>
                    <th className="py-3 px-4 text-right">불량수량</th>
                    <th className="py-3 px-4 text-right">환산 손실</th>
                    <th className="py-3 px-4">조치 내용</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {defects.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">등록된 조치 이력이 존재하지 않습니다.</td>
                    </tr>
                  ) : (
                    defects.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                        <td className="py-3.5 px-4 font-mono text-slate-500">{item.date}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-rose-600">{item.lot}</td>
                        <td className="py-3.5 px-4 font-medium text-slate-800">{item.name}</td>
                        <td className="py-3.5 px-4 font-semibold text-rose-500">{item.defectType}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-900">{item.qty} ea</td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-rose-600">{item.cost}</td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">{item.action}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* 1) 품질 검사 수동 등록 모달 */}
      {showAddInspectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">현장 품질 전수 검수 기록</h3>
              <button onClick={() => setShowAddInspectModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmitInspect} className="p-5 space-y-4">
              {errorMsg && <div className="p-2.5 bg-rose-50 text-rose-700 border border-rose-200 rounded text-xs">{errorMsg}</div>}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">가동 라인</label>
                <select value={inspectLine} onChange={(e) => setInspectLine(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs">
                  <option value="LINE 01">LINE 01</option>
                  <option value="LINE 02">LINE 02</option>
                  <option value="LINE 03">LINE 03</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">생산 완제품</label>
                <select value={inspectName} onChange={(e) => setInspectName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs">
                  <option value="프리미엄 컵라면 (매운맛)">프리미엄 컵라면 (매운맛)</option>
                  <option value="즉석 햅쌀밥 (210g)">즉석 햅쌀밥 (210g)</option>
                  <option value="매콤달콤 즉석 떡볶이">매콤달콤 즉석 떡볶이</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">총 검사수량 (ea)</label>
                  <input type="number" value={inspectQty} onChange={(e) => setInspectQty(e.target.value)} placeholder="1000" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">양품 합격수량 (ea)</label>
                  <input type="number" value={inspectGoodQty} onChange={(e) => setInspectGoodQty(e.target.value)} placeholder="995" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs" />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">최종 판정</label>
                <select value={inspectResult} onChange={(e) => setInspectResult(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs">
                  <option value="PASS">합격 (PASS)</option>
                  <option value="WARN">주의 (WARN)</option>
                  <option value="FAIL">불합격 (FAIL)</option>
                </select>
              </div>
              <div className="pt-2 flex gap-2">
                <button type="submit" className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs py-2.5 rounded-lg">기록 저장</button>
                <button type="button" onClick={() => setShowAddInspectModal(false)} className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs py-2.5 rounded-lg">취소</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2) 품질 검사 기준 등록 모달 */}
      {showAddStandardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">신규 HACCP 기준 등록</h3>
              <button onClick={() => setShowAddStandardModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmitStandard} className="p-5 space-y-4">
              {errorMsg && <div className="p-2.5 bg-rose-50 text-rose-700 border border-rose-200 rounded text-xs">{errorMsg}</div>}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">대상 원부자재/품목</label>
                <input type="text" value={stdTarget} onChange={(e) => setStdTarget(e.target.value)} placeholder="예: 동결건조 스프링 가루" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">한계 규격 수치</label>
                <input type="text" value={stdSpec} onChange={(e) => setStdSpec(e.target.value)} placeholder="예: 습도 5% 이하 유지" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">검사 장비 / 측정 방법</label>
                <input type="text" value={stdMethod} onChange={(e) => setStdMethod(e.target.value)} placeholder="예: 자동 분광 수분계 계측" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">측정 주기</label>
                <input type="text" value={stdFrequency} onChange={(e) => setStdFrequency(e.target.value)} placeholder="예: 매 배치 또는 1시간 주기" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs" />
              </div>
              <div className="pt-2 flex gap-2">
                <button type="submit" className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs py-2.5 rounded-lg">기준 반영</button>
                <button type="button" onClick={() => setShowAddStandardModal(false)} className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs py-2.5 rounded-lg">취소</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3) 불량 이상 이력 조치 이력 등록 모달 */}
      {showAddDefectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">HACCP 이상 및 조치 대장 추가</h3>
              <button onClick={() => setShowAddDefectModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmitDefect} className="p-5 space-y-4">
              {errorMsg && <div className="p-2.5 bg-rose-50 text-rose-700 border border-rose-200 rounded text-xs">{errorMsg}</div>}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">발생 LOT 번호</label>
                  <input type="text" value={defectLot} onChange={(e) => setDefectLot(e.target.value)} placeholder="LOT260706-02" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-mono" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">완제품명</label>
                  <select value={defectName} onChange={(e) => setDefectName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs">
                    <option value="프리미엄 컵라면 (매운맛)">프리미엄 컵라면 (매운맛)</option>
                    <option value="즉석 햅쌀밥 (210g)">즉석 햅쌀밥 (210g)</option>
                    <option value="매콤달콤 즉석 떡볶이">매콤달콤 즉석 떡볶이</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">불량 유형</label>
                  <input type="text" value={defectType} onChange={(e) => setDefectType(e.target.value)} placeholder="예: 스프 밀봉 불량" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">불량 수량 (ea)</label>
                  <input type="number" value={defectQty} onChange={(e) => setDefectQty(e.target.value)} placeholder="50" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-mono" />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">환산 손실 금액</label>
                <input type="text" value={defectCost} onChange={(e) => setDefectCost(e.target.value)} placeholder="예: ₩75,000" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">정비 조치 내역</label>
                <textarea value={defectAction} onChange={(e) => setDefectAction(e.target.value)} placeholder="수행한 위생 및 기계 밸브 조치 내역..." rows={3} className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-amber-500 focus:bg-white" />
              </div>
              <div className="pt-2 flex gap-2">
                <button type="submit" className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs py-2.5 rounded-lg">전산 반영</button>
                <button type="button" onClick={() => setShowAddDefectModal(false)} className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs py-2.5 rounded-lg">취소</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
