import React, { useState, useEffect } from 'react';
import { Search, RotateCcw, Truck, Plus, X } from 'lucide-react';
import { MesApi } from '../api/MesApi';

export default function ShipmentView() {
  const [startDate, setStartDate] = useState('2026-07-01');
  const [endDate, setEndDate] = useState('2026-07-15');
  const [status, setStatus] = useState('ALL');

  // 데이터 상태 관리
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  // 등록 모달 상태
  const [showAddModal, setShowAddModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [shipName, setShipName] = useState('프리미엄 컵라면 (매운맛)');
  const [shipQty, setShipQty] = useState('');
  const [shipClient, setShipClient] = useState('');

  const fetchShipments = async () => {
    setLoading(true);
    try {
      const data = await MesApi.getShipments();
      setShipments(data || []);
    } catch (e) {
      console.error('출하 리스트 수집 실패:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const handleReset = () => {
    setStartDate('2026-07-01');
    setEndDate('2026-07-15');
    setStatus('ALL');
    fetchShipments();
  };

  const filteredShipments = shipments.filter(item => {
    if (status !== 'ALL' && item.status !== status) return false;
    return true;
  });

  const handleCreateShipment = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!shipQty || !shipClient) {
      setErrorMsg('출하 수량 및 납품 거래처를 정확히 입력해 주세요.');
      return;
    }
    try {
      await MesApi.createShipment({
        name: shipName,
        qty: Number(shipQty),
        client: shipClient
      });
      setShowAddModal(false);
      setShipQty('');
      setShipClient('');
      fetchShipments();
    } catch (e) {
      setErrorMsg('출하 지시 등록 실패');
    }
  };

  return (
    <div className="space-y-6">
      {/* 필터 바 */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div className="sm:col-span-2">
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
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">배송 상태</label>
            <select 
              value={status} 
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
            >
              <option value="ALL">전체</option>
              <option value="COMPLETED">출하완료</option>
              <option value="SHIPPING">운송중</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={fetchShipments}
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <Search size={13} />
              <span>조회</span>
            </button>
            <button 
              onClick={handleReset}
              className="border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              <RotateCcw size={13} />
              <span>초기화</span>
            </button>
          </div>
        </div>

        <div className="mt-4">
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
          >
            <Plus size={13} />
            <span>완제품 수송 출하 등록</span>
          </button>
        </div>
      </div>

      {/* 출하 정보 테이블 */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Truck size={16} className="text-amber-500 animate-bounce" />
              <span>완제품 보관소 및 차량 출하 전산망</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">식품 유통 기한 및 저온 배송 규격을 준수하는 최종 납품 전산 이력</p>
          </div>
          <span className="text-[11px] font-mono text-slate-400">검색결과: {filteredShipments.length} 건</span>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-xs font-mono text-slate-400 font-bold">전국 콜드체인 유통망 동기화중...</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">출하 일련번호</th>
                  <th className="py-3 px-4">완제품명</th>
                  <th className="py-3 px-4 text-right">출하수량</th>
                  <th className="py-3 px-4">최종 납품 거래처</th>
                  <th className="py-3 px-4">선적 및 배송일자</th>
                  <th className="py-3 px-4 text-center">배송상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredShipments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">조건에 부합하는 출하 완제품 대장이 없습니다.</td>
                  </tr>
                ) : (
                  filteredShipments.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 tracking-tight">{item.id}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-800">{item.name}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">{item.qty.toLocaleString()} ea</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">{item.client}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">{item.date}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-md border ${
                          item.status === 'COMPLETED' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                        }`}>
                          {item.status === 'COMPLETED' ? '출하완료' : '운송중'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* 출하 추가 모달 */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Truck size={16} className="text-amber-500" />
                <span>안전 HACCP 선적 출하 지시</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleCreateShipment} className="p-5 space-y-4">
              {errorMsg && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded text-rose-700 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">출하 품목 선택</label>
               <select value={shipName} onChange={(e) => setShipName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs"
                >
                  <option value="프리미엄 컵라면 (매운맛)">프리미엄 컵라면 (매운맛)</option>
                  <option value="즉석 햅쌀밥 (210g)">즉석 햅쌀밥 (210g)</option>
                  <option value="매콤달콤 즉석 떡볶이">매콤달콤 즉석 떡볶이</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">출하 요청 수량 (ea)</label>
                <input 
                  type="number"
                  value={shipQty}
                  onChange={(e) => setShipQty(e.target.value)}
                  placeholder="예: 10000"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-mono focus:outline-none focus:border-amber-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">납품 거래처명 (체인망)</label>
                <input 
                  type="text"
                  value={shipClient}
                  onChange={(e) => setShipClient(e.target.value)}
                  placeholder="예: 홈플러스 세종물류센터"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-amber-500 focus:bg-white"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button 
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs py-2.5 rounded-lg"
                >
                  출하 전산망 반영
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs py-2.5 rounded-lg"
                >
                  취소
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
