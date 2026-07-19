import React, { useState, useEffect } from 'react';
import { Settings, Tool, Activity, Calendar, Award, CheckSquare, Plus, X, ToggleLeft, ToggleRight } from 'lucide-react';
import { MesApi } from '../api/MesApi';

export default function FacilityView() {
  const [activeSubTab, setActiveSubTab] = useState('status'); // status, maintenance, history
  
  // 데이터 상태 관리
  const [facilities, setFacilities] = useState([]);
  const [plans, setPlans] = useState([]);
  const [histories, setHistories] = useState([]);
  const [loading, setLoading] = useState(true);

  // 모달 제어 및 입력 폼
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [planTarget, setPlanTarget] = useState('');
  const [planDetail, setPlanDetail] = useState('');
  const [planDate, setPlanDate] = useState('');
  const [planPerson, setPlanPerson] = useState('');

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [facs, plns, hists] = await Promise.all([
        MesApi.getFacilityStatuses(),
        MesApi.getMaintenancePlans(),
        MesApi.getFacilityHistory()
      ]);
      setFacilities(facs || []);
      setPlans(plns || []);
      setHistories(hists || []);
    } catch (e) {
      console.error('설비 데이터 연동 오류:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // 설비 가동 상태 전환 토글 액션
  const handleToggleState = async (name) => {
    try {
      await MesApi.toggleFacilityStatus(name);
      loadAllData();
    } catch (e) {
      console.error('설비 가동 상태 토글 오류:', e);
    }
  };

  // 정비 계획 등록
  const handleCreatePlan = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!planTarget || !planDetail || !planDate) {
      setErrorMsg('정비 대상, 작업 내용 및 일자를 선택해 주세요.');
      return;
    }
    try {
      await MesApi.createMaintenancePlan({
        target: planTarget,
        detail: planDetail,
        date: planDate,
        person: planPerson
      });
      setShowAddPlanModal(false);
      setPlanTarget('');
      setPlanDetail('');
      setPlanDate('');
      setPlanPerson('');
      loadAllData();
    } catch (e) {
      setErrorMsg('예방 정비 계획 등록 중 오류가 발생했습니다.');
    }
  };

  // 정비 계획 수행 완료 처리
  const handleCompletePlan = async (id) => {
    try {
      await MesApi.completeMaintenancePlan(id);
      loadAllData();
    } catch (e) {
      console.error('계획 완료 처리 에러:', e);
    }
  };

  return (
    <div className="space-y-6">
      {/* 서브 탭 제어 */}
      <div className="flex border-b border-slate-200 gap-1 bg-white p-1 rounded-xl w-fit border shadow-xs">
        <button 
          onClick={() => setActiveSubTab('status')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'status' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          설비 가동 현황
        </button>
        <button 
          onClick={() => setActiveSubTab('maintenance')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'maintenance' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          예방정비 계획 목록
        </button>
        <button 
          onClick={() => setActiveSubTab('history')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'history' 
              ? 'bg-amber-500 text-white font-bold' 
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          정비/수리 이력
        </button>
      </div>

      {activeSubTab === 'status' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-900">식품 생산 공정 주요 기기 가동 통계</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">배합, 충진, 포장, 멸균기 등 라인별 정합화 센서 가동 모니터링 및 즉석 제어</p>
            </div>
            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-mono">가동 기기: {facilities.length} 대</span>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-xs font-mono text-slate-400">중앙 센서 통신 링크 연결 중...</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">기기명</th>
                    <th className="py-3 px-4">소속 라인</th>
                    <th className="py-3 px-4">구분</th>
                    <th className="py-3 px-4">가동 상태</th>
                    <th className="py-3 px-4 text-right">종합 설비 효율 (OEE)</th>
                    <th className="py-3 px-4">최근 점검일</th>
                    <th className="py-3 px-4 text-center">동적 제어</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {facilities.map((item, idx) => {
                    let stateBadge = '';
                    if (item.state === 'RUNNING') stateBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                    if (item.state === 'WARN') stateBadge = 'bg-rose-50 text-rose-700 border-rose-200';
                    if (item.state === 'OFFLINE') stateBadge = 'bg-slate-50 text-slate-500 border-slate-200';

                    const stateText = item.state === 'RUNNING' ? '가동중' : item.state === 'WARN' ? '점검경고' : '정지';

                    return (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                        <td className="py-3.5 px-4 font-bold text-slate-900">{item.name}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-500">{item.line}</td>
                        <td className="py-3.5 px-4 text-slate-600">{item.type}</td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-md border ${stateBadge}`}>
                            {stateText}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">{item.utilization}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-500">{item.checkDate}</td>
                        <td className="py-3.5 px-4 text-center">
                          <button 
                            onClick={() => handleToggleState(item.name)}
                            className={`px-3 py-1 text-[10px] font-bold rounded-lg border transition-all active:scale-95 flex items-center gap-1 mx-auto ${
                              item.state === 'RUNNING' 
                                ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200' 
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border-emerald-200'
                            }`}
                          >
                            <span>{item.state === 'RUNNING' ? '강제점검 전환' : '정상 가동 승인'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'maintenance' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Calendar size={15} className="text-amber-500" />
                <span>정기/수시 설비 예방정비 모듈 계획</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">HACCP 안전성 확보를 위해 미리 스케줄링된 파이프 수동 세척, 히터선 체크 교체 일정</p>
            </div>
            <button 
              onClick={() => setShowAddPlanModal(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              <Plus size={13} />
              <span>정비 스케줄 등록</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-xs font-mono text-slate-400">정비 일정 동기화 전송 수신 중...</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">정비 대상 기기명</th>
                    <th className="py-3 px-4">세부 정비/윤활 교체 내용</th>
                    <th className="py-3 px-4">예정일자</th>
                    <th className="py-3 px-4">현장 승인 오퍼레이터</th>
                    <th className="py-3 px-4 text-center">진행상태</th>
                    <th className="py-3 px-4 text-center">액션 및 완료조치</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {plans.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">등록된 정비 계획 일정이 비어 있습니다.</td>
                    </tr>
                  ) : (
                    plans.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                        <td className="py-3.5 px-4 font-bold text-slate-900">{item.target}</td>
                        <td className="py-3.5 px-4 text-slate-700 font-medium">{item.detail}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-500">{item.date}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-600">{item.person}</td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-md border ${
                            item.state === 'SCHEDULED' 
                              ? 'bg-amber-50 text-amber-700 border-amber-200' 
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {item.state === 'SCHEDULED' ? '점검예정' : '작업완료'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {item.state === 'SCHEDULED' ? (
                            <button 
                              onClick={() => handleCompletePlan(item.id)}
                              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] py-1 px-3 rounded-lg font-bold transition-all active:scale-95"
                            >
                              점검 및 정비 완료 승인
                            </button>
                          ) : (
                            <span className="text-[10px] font-mono text-slate-400">완료 서명됨</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'history' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">영구 설비 이력 대장 (유지관리 현황)</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">안전성 및 HACCP 모니터링 무결성을 위해 기록되는 부품 교체 및 클리닝 유지보수 비용 수리이력</p>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-xs font-mono text-slate-400">수리 및 분해 소독 이력 불러오는 중...</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">조치일자</th>
                    <th className="py-3 px-4">설비 기기명</th>
                    <th className="py-3 px-4">구분 라인</th>
                    <th className="py-3 px-4">교체 및 소독 분류</th>
                    <th className="py-3 px-4 text-right">환산 수리 예산</th>
                    <th className="py-3 px-4">상세 특이사항 조치기록</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {histories.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                      <td className="py-3.5 px-4 font-mono text-slate-500">{item.date}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-800">{item.name}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-500">{item.line}</td>
                      <td className="py-3.5 px-4 text-amber-600 font-semibold">{item.type}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-800">{item.cost}</td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">{item.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* 정비 계획 추가 등록 모달 */}
      {showAddPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Settings size={16} className="text-amber-500 animate-spin" />
                <span>신규 예방정비 정기 스케줄 등록</span>
              </h3>
              <button onClick={() => setShowAddPlanModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreatePlan} className="p-5 space-y-4">
              {errorMsg && <div className="p-2.5 bg-rose-50 text-rose-700 border border-rose-200 rounded text-xs">{errorMsg}</div>}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">정비 대상 기기/라인</label>
                <input 
                  type="text" 
                  value={planTarget} 
                  onChange={(e) => setPlanTarget(e.target.value)} 
                  placeholder="예: LINE 03 금속 검출 센서기" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-amber-500 focus:bg-white" 
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">세부 정비 교체 내용</label>
                <textarea 
                  value={planDetail} 
                  onChange={(e) => setPlanDetail(e.target.value)} 
                  placeholder="예: 표준 시험편 통과 교정 및 내부 롤러 압력 조정 분해 세척 수행 예정" 
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-amber-500 focus:bg-white" 
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">점검 예정 일자</label>
                  <input 
                    type="date" 
                    value={planDate} 
                    onChange={(e) => setPlanDate(e.target.value)} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">책임 오퍼레이터</label>
                  <input 
                    type="text" 
                    value={planPerson} 
                    onChange={(e) => setPlanPerson(e.target.value)} 
                    placeholder="김철수 주임" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs" 
                  />
                </div>
              </div>
              <div className="pt-2 flex gap-2">
                <button type="submit" className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs py-2.5 rounded-lg">스케줄 등록</button>
                <button type="button" onClick={() => setShowAddPlanModal(false)} className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs py-2.5 rounded-lg">취소</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
