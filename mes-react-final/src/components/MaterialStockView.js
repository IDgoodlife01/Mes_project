import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, Database, ArrowUpRight, AlertOctagon, HelpCircle, 
  ChevronRight, RefreshCw, CheckSquare 
} from 'lucide-react';
import { MesApi } from '../api/MesApi';

export default function MaterialStockView({ materials, onRefresh }) {
  const [materialCode, setMaterialCode] = useState('MT-CHIP-01');
  const [qty, setQty] = useState(50);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInbound = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const data = await MesApi.inboundMaterial(materialCode, qty);
      setSuccess(`[자재 보충 완료] ${data.materialName} 자재가 ${qty}${data.unit} 정상 입하되어 총 재고 ${data.currentStock}${data.unit}로 증설되었습니다.`);
      onRefresh(); // 부모 데이터 새로고침
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || '자재 입고 중 에러가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 최대 저장 케파 기준값 (시각 비주얼 게이지용)
  const maxCapacityMap = {
    'MT-CHIP-01': 200,
    'MT-PCB-01': 150,
    'MT-SEN-01': 80,
    'MT-CAB-01': 500,
    'MT-VAL-01': 50
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. 실시간 보관 재고 쉘프 */}
      <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Database size={16} className="text-slate-500" />
              <span>실시간 원자재 보관 랙 현황 (Inventory Rack)</span>
            </h2>
            <button 
              onClick={onRefresh}
              className="p-1.5 hover:bg-slate-50 rounded border border-slate-200 text-slate-500 hover:text-slate-800 transition-all shadow-xs"
              title="새로고침"
            >
              <RefreshCw size={13} />
            </button>
          </div>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            스마트 자재 보관 구역에 실시간 적재 관리되는 가용 자재 현황입니다. 적정 수량 미만으로 하락 시 공정 라인 가동이 자동 대기 보류(Shortage) 상태로 정지됩니다.
          </p>

          {/* 재고 카드 리스트 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {materials.map((mat) => {
              const maxCap = maxCapacityMap[mat.materialCode] || 100;
              const fillPercentage = Math.min(Math.round((mat.currentStock / maxCap) * 100), 100);
              const isShortage = mat.currentStock < 15; // 15개 미만이면 부족 알림

              return (
                <div
                  key={mat.id}
                  className="p-4 bg-slate-50/50 rounded-xl border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    {/* 상단 라벨 */}
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-slate-400 block">{mat.materialCode}</span>
                        <h4 className="text-xs font-bold text-slate-800 mt-0.5">{mat.materialName}</h4>
                      </div>
                      {isShortage ? (
                        <span className="flex items-center gap-1 text-[9px] font-bold text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded">
                          <AlertOctagon size={10} />
                          <span>보강 요망</span>
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                          적정 보유
                        </span>
                      )}
                    </div>

                    {/* 수치 보유량 */}
                    <div className="flex items-baseline gap-1 pt-2">
                      <span className="text-xl font-bold text-slate-900 font-mono">{mat.currentStock}</span>
                      <span className="text-xs text-slate-500">{mat.unit}</span>
                      <span className="text-slate-400 text-[10px] font-mono ml-auto">/ {maxCap} {mat.unit}</span>
                    </div>
                  </div>

                  {/* 게이지 바 */}
                  <div className="mt-4 space-y-1">
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${isShortage ? 'bg-rose-500' : 'bg-indigo-600'}`}
                        style={{ width: `${fillPercentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[9px] font-mono text-slate-400">
                      <span>0%</span>
                      <span>보관율: {fillPercentage}%</span>
                      <span>MAX</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 하단 범례 안내 */}
        <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded bg-indigo-600" />
            <span>정상 자재 재고</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded bg-rose-500" />
            <span>15단위 미만 공급 경보</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
            * 보관한도는 실시간 조율될 수 있습니다.
          </span>
        </div>
      </div>

      {/* 2. 자재 수동 추가 입하 양식 */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Package size={16} className="text-slate-500" />
            <span>원자재 수동 추가 입고</span>
          </h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            모든 입고 내역은 즉시 전산에 수동 반영되며, 자재 부족으로 대기 중이었던 기존 작업 지시는 충분한 자재가 차는 즉시 자동으로 가동 상태로 갱신됩니다.
          </p>

          {/* 에러/성공 피드백 */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded text-rose-700 text-xs flex items-center gap-2"
              >
                <AlertOctagon size={15} className="shrink-0" />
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

          <form onSubmit={handleInbound} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">대상 원자재 품목</label>
              <select
                value={materialCode}
                onChange={(e) => setMaterialCode(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded py-2.5 px-3 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
              >
                {materials.map((mat) => (
                  <option key={mat.id} value={mat.materialCode} className="bg-white text-slate-900">
                    {mat.materialName} ({mat.materialCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">추가 공급량 (Inbound Qty)</label>
              <input
                type="number"
                min="1"
                required
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded py-2.5 px-3 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded border border-slate-900 shadow-sm active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-55"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <ArrowUpRight size={13} />
                  <span>자재 증설 입고</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* 하단 추가 안내 */}
        <div className="mt-6 p-3 bg-slate-50 rounded-lg border border-slate-200 text-[10px] text-slate-500 leading-tight">
          <span>* 실시간 컨베이어 구동 모듈과 오더 가동률 테스트를 진행하려면 원자재들을 적정량 이상으로 보존 유지하십시오.</span>
        </div>
      </div>

    </div>
  );
}
