import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardCheck, Clock, AlertTriangle, CheckSquare, 
  PlusCircle, BookOpen, Layers, HelpCircle, RefreshCw 
} from 'lucide-react';
import { MesApi } from '../api/MesApi';

export default function WorkOrderView({ currentUser, workOrders, onRefresh, materials }) {
  const [productCode, setProductCode] = useState('FP-RAMEN-01');
  const [targetQty, setTargetQty] = useState(50);
  const [showBomModal, setShowBomModal] = useState(null); // 제품코드 들어감
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // BOM 하드코딩 맵 (자료 표시용)
  const bomSpecs = {
    'FP-RAMEN-01': [
      { code: 'RM-NOODLE-01', name: '유탕건조면 (꼬들형)', qty: 1, unit: '개' },
      { code: 'RM-SOUP-01', name: '사골 매운 스프 분말', qty: 12, unit: 'g' },
      { code: 'RM-VEGE-01', name: '동결건조 야채 블록', qty: 1, unit: '개' },
      { code: 'RM-PACK-01', name: '친환경 위생 용기/커버', qty: 1, unit: '개' },
    ],
    'FP-RICE-02': [
      { code: 'RM-RICE-01', name: '국산 유기농 햅쌀', qty: 0.15, unit: 'kg' },
      { code: 'RM-PACK-01', name: '친환경 위생 용기/커버', qty: 1, unit: '개' },
    ],
    'FP-TTEOK-03': [
      { code: 'RM-TTEOK-01', name: '쫄깃한 쌀떡 사리', qty: 1, unit: '개' },
      { code: 'RM-SOUP-01', name: '사골 매운 스프 분말', qty: 15, unit: 'g' },
      { code: 'RM-PACK-01', name: '친환경 위생 용기/커버', qty: 1, unit: '개' },
    ]
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const data = await MesApi.createWorkOrder(productCode, targetQty);
      if (data.status === 'SHORTAGE') {
        setError(`[자재 부족 발생] 작업지시 ${data.id}호가 대기열에 등록되었으나, 원자재 재고가 소요량보다 부족하여 가동이 보류되었습니다.`);
      } else {
        setSuccess(`[작업 발령 완료] 작업지시 ${data.id}호가 가동 대기(WAITING) 상태로 정상 등록 완료되었습니다.`);
      }
      onRefresh(); // 부모 데이터 새로고침
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || '작업지시 등록 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. 작업지시 수동 신규 발령 */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <PlusCircle size={16} className="text-slate-500" />
            <span>신규 생산 작업지시 발령</span>
          </h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            생산 대상 완제품 모델과 목표 수량을 입력하면, 자율 BOM 검산 모듈이 실시간 자재 재고 보유량을 검토하여 공정 가동 적격 여부를 판단합니다.
          </p>

          {/* 에러/성공 피드백 */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded text-amber-700 text-xs flex items-start gap-2"
              >
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded text-emerald-700 text-xs flex items-start gap-2"
              >
                <CheckSquare size={15} className="shrink-0 mt-0.5" />
                <span>{success}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {currentUser && currentUser.role !== '총괄관리자' && (
            <div className="p-3 bg-rose-50 border border-rose-250 text-rose-700 text-xs rounded mb-4 flex items-start gap-2 leading-tight">
              <AlertTriangle size={15} className="shrink-0 mt-0.5 text-rose-600" />
              <span>[권한 제한] 신규 작업지시 발령 권한이 없습니다. 작업지시는 <strong>총괄관리자 (공장 소장)</strong> 계정으로 로그인한 경우에만 수동 등록할 수 있습니다. 현장 오퍼레이터는 가동 모니터링 및 실무 조치만 담당합니다.</span>
            </div>
          )}

          <form onSubmit={handleCreateOrder} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">완제품 품목 코드</label>
              <select
                value={productCode}
                onChange={(e) => setProductCode(e.target.value)}
                disabled={currentUser?.role !== '총괄관리자'}
                className="w-full bg-slate-50 border border-slate-200 rounded py-2.5 px-3 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-all disabled:opacity-55"
              >
                <option value="FP-RAMEN-01" className="bg-white text-slate-900 font-sans">FP-RAMEN-01 (프리미엄 컵라면 매운맛)</option>
                <option value="FP-RICE-02" className="bg-white text-slate-900 font-sans">FP-RICE-02 (즉석 햅쌀밥 210g)</option>
                <option value="FP-TTEOK-03" className="bg-white text-slate-900 font-sans">FP-TTEOK-03 (매콤달콤 즉석 떡볶이)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">생산 목표 수량 (Target Qty)</label>
              <input
                type="number"
                min="10"
                required
                disabled={currentUser?.role !== '총괄관리자'}
                value={targetQty}
                onChange={(e) => setTargetQty(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-all disabled:opacity-55"
              />
            </div>

            {/* 현재 선택한 제품의 필요 자재 미리보기 */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 font-mono">
                <Layers size={11} className="text-slate-400" />
                <span>선택 품목 1개당 소요 BOM 기준 자재</span>
              </span>
              <div className="divide-y divide-slate-200/60">
                {bomSpecs[productCode]?.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-1.5 text-xs">
                    <span className="text-slate-600">{item.name}</span>
                    <span className="text-slate-800 font-mono font-semibold">{item.qty} {item.unit}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || currentUser?.role !== '총괄관리자'}
              className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded border border-slate-900 shadow-sm active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-55"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <ClipboardCheck size={13} />
                  <span>생산 작업지시 발령</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* 도움말 박스 */}
        <div className="mt-6 p-3 bg-slate-50 rounded-lg border border-slate-200 text-[10px] text-slate-500 flex items-start gap-2">
          <HelpCircle size={13} className="text-slate-400 shrink-0 mt-0.5" />
          <span className="leading-tight">등록 완료 시 공정 시뮬레이션 대기열에 등록되며, 진행 중인 기존 지시가 마무리되면 즉각 라인에 반영됩니다.</span>
        </div>
      </div>

      {/* 2. 실시간 가동 지시 현황판 */}
      <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock size={16} className="text-slate-500" />
              <span>실시간 가동 지시 대기열 (Active Work Queue)</span>
            </h2>
            <button 
              onClick={onRefresh}
              className="p-1.5 hover:bg-slate-50 rounded border border-slate-200 text-slate-500 hover:text-slate-800 transition-all shadow-xs"
              title="데이터 새로고침"
            >
              <RefreshCw size={13} />
            </button>
          </div>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            현재 공정 설비 라인에서 조립 및 작동 중인 실시간 생산 지시 목록입니다. 진척도가 100%에 도달하면 완제품 보관고로 정산 이송됩니다.
          </p>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {workOrders.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                현재 전산망에 등록된 생산 작업지시가 존재하지 않습니다.
              </div>
            ) : (
              workOrders.map((order) => {
                const progress = order.targetQty > 0 ? Math.round((order.currentQty / order.targetQty) * 100) : 0;
                
                let badgeStyle = 'text-slate-500 border-slate-200 bg-slate-50';
                let badgeText = '가동 대기 (WAITING)';
                if (order.status === 'IN_PROGRESS') {
                  badgeStyle = 'text-indigo-600 border-indigo-100 bg-indigo-50';
                  badgeText = '공정 가동 중 (RUNNING)';
                } else if (order.status === 'COMPLETED') {
                  badgeStyle = 'text-emerald-600 border-emerald-100 bg-emerald-50';
                  badgeText = '최종 완료 (COMPLETED)';
                } else if (order.status === 'SHORTAGE') {
                  badgeStyle = 'text-rose-600 border-rose-100 bg-rose-50';
                  badgeText = '자재 부족 보류 (SHORTAGE)';
                }

                return (
                  <div
                    key={order.id}
                    className="p-4 bg-slate-50/50 rounded-xl border border-slate-200 hover:border-slate-300 transition-all space-y-3"
                  >
                    {/* 카드 타이틀 헤더 */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-slate-400">#{order.id}호 지시</span>
                        <h4 className="text-sm font-bold text-slate-800">{order.productName}</h4>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${badgeStyle}`}>
                        {badgeText}
                      </span>
                    </div>

                    {/* 소요 규격 및 수량 수율 */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs border-t border-b border-slate-200/60 py-2">
                      <div>
                        <span className="text-[10px] text-slate-400 block">완제품 코드</span>
                        <span className="text-slate-600 font-mono">{order.productCode}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">목표 / 가공 수량</span>
                        <span className="text-slate-600 font-mono">{order.currentQty} / {order.targetQty} 개</span>
                      </div>
                      <div className="col-span-2 sm:col-span-1 flex justify-between items-center sm:block">
                        <span className="text-[10px] text-slate-400 block">BOM 소요 명세</span>
                        <button
                          onClick={() => setShowBomModal(order.productCode)}
                          className="text-[10px] text-indigo-600 hover:text-indigo-800 underline underline-offset-2 flex items-center gap-1 shrink-0 focus:outline-none"
                        >
                          <BookOpen size={11} />
                          <span>BOM 구성품 조회</span>
                        </button>
                      </div>
                    </div>

                    {/* 진척도 바 */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-400">실시간 조립 진행률</span>
                        <span className="font-mono text-slate-700 font-bold">{progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                        <div 
                          className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* BOM 상세 보기 팝업 모달 */}
      <AnimatePresence>
        {showBomModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* 모달 아웃라인 백드롭 */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBomModal(null)}
              className="absolute inset-0 bg-slate-900/30 backdrop-blur-xs"
            />

            {/* 모달 카드 바디 */}
            <motion.div 
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              className="relative w-full max-w-sm bg-white border border-slate-200 rounded-xl p-6 shadow-xl z-10"
            >
              <h3 className="text-sm font-bold text-slate-900 mb-2">BOM (소요 원자재 명세)</h3>
              <p className="text-xs text-slate-500 mb-4">완제품 <span className="text-indigo-600 font-semibold">{showBomModal}</span> 조립에 투입되는 단위 원자재 및 배합 기준 사양입니다.</p>
              
              <div className="bg-slate-50 rounded-lg p-4 divide-y divide-slate-200/60 border border-slate-200">
                {bomSpecs[showBomModal]?.map((spec, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 text-xs font-mono">
                    <div className="flex flex-col">
                      <span className="text-slate-700 font-bold">{spec.name}</span>
                      <span className="text-slate-400 text-[10px]">{spec.code}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-600 font-medium">{spec.qty}{spec.unit} 소요</span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setShowBomModal(null)}
                className="mt-6 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-2 rounded border border-slate-200 transition-all focus:outline-none"
              >
                소요 분석창 닫기
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
