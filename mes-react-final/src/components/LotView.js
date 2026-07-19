import React, { useState, useEffect } from 'react';
import { Search, RotateCcw, Barcode, Plus, X } from 'lucide-react';
import { MesApi } from '../api/MesApi';

export default function LotView() {
  const [startDate, setStartDate] = useState('2026-07-01');
  const [endDate, setEndDate] = useState('2026-07-15');
  const [product, setProduct] = useState('ALL');
  const [line, setLine] = useState('ALL');
  
  const [lotRecords, setLotRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // 등록 폼 상태
  const [formLot, setFormLot] = useState('');
  const [formName, setFormName] = useState('프리미엄 컵라면 (매운맛)');
  const [formLine, setFormLine] = useState('LINE 01');
  const [formQty, setFormQty] = useState('');
  const [formStatus, setFormStatus] = useState('OK');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchLots = async () => {
    setLoading(true);
    try {
      const data = await MesApi.getLots();
      setLotRecords(data || []);
    } catch (e) {
      console.error('LOT 목록 로드 에러:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLots();
  }, []);

  const handleReset = () => {
    setStartDate('2026-07-01');
    setEndDate('2026-07-15');
    setProduct('ALL');
    setLine('ALL');
    fetchLots();
  };

  const filteredLots = lotRecords.filter(item => {
    if (line !== 'ALL' && item.line !== line) return false;
    if (product !== 'ALL' && !item.name.includes(product)) return false;
    return true;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formLot || !formQty) {
      setErrorMsg('모든 필수 항목을 기재해 주세요.');
      return;
    }
    try {
      await MesApi.createLot({
        lot: formLot,
        name: formName,
        line: formLine,
        qty: Number(formQty),
        status: formStatus
      });
      setShowAddModal(false);
      // 폼 초기화
      setFormLot('');
      setFormQty('');
      // 새로고침
      fetchLots();
    } catch (e) {
      setErrorMsg(e.response?.data?.error || 'LOT 전산 등록 실패');
    }
  };

  // 가상의 LOT 번호 생성 유틸
  const generateAutoLot = () => {
    const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
    const rand = Math.floor(Math.random() * 90) + 10;
    setFormLot(`LOT${today}-${rand}`);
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
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">제품</label>
            <select 
              value={product} 
              onChange={(e) => setProduct(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
            >
              <option value="ALL">전체</option>
              <option value="컵라면">프리미엄 컵라면 (매운맛)</option>
              <option value="햅쌀밥">즉석 햅쌀밥 (210g)</option>
              <option value="떡볶이">매콤달콤 즉석 떡볶이</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">라인</label>
            <select 
              value={line} 
              onChange={(e) => setLine(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
            >
              <option value="ALL">전체</option>
              <option value="LINE 01">LINE 01</option>
              <option value="LINE 02">LINE 02</option>
              <option value="LINE 03">LINE 03</option>
              <option value="LINE 04">LINE 04</option>
              <option value="LINE 05">LINE 05</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-between items-center">
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
          >
            <Plus size={13} />
            <span>수동 LOT 발행</span>
          </button>
          <div className="flex gap-2">
            <button 
              onClick={fetchLots}
              className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <Search size={13} />
              <span>조회</span>
            </button>
            <button 
              onClick={handleReset}
              className="border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              <RotateCcw size={13} />
              <span>초기화</span>
            </button>
          </div>
        </div>
      </div>

      {/* LOT 목록 테이블 */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Barcode size={16} className="text-amber-500" />
              <span>원자재 추적 및 생산 LOT 대장</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">HACCP 안전성 확보를 위한 투입 원자재 역추적 정보</p>
          </div>
          <span className="text-[11px] font-mono text-slate-400">검색결과: {filteredLots.length} 건</span>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-xs font-mono text-slate-400">LOT 추적망 동기화 중...</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">LOT 번호</th>
                  <th className="py-3 px-4">제품명</th>
                  <th className="py-3 px-4">라인</th>
                  <th className="py-3 px-4 text-right">생산수량</th>
                  <th className="py-3 px-4">생산일시</th>
                  <th className="py-3 px-4 text-center">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredLots.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">해당 검색 조건에 일치하는 생산 LOT 이력이 없습니다.</td>
                  </tr>
                ) : (
                  filteredLots.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 tracking-tight">{item.lot}</td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">{item.name}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-500">{item.line}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900">{item.qty.toLocaleString()}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">{item.timestamp}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-md border ${
                          item.status === 'OK' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {item.status === 'OK' ? '정상' : '불량'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* 하단 페이지네이션 아웃라인 */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
          <span>1-{filteredLots.length} / {filteredLots.length}개 결과 표시</span>
          <div className="flex items-center gap-1.5 font-mono">
            <button className="px-2 py-1 bg-white border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50" disabled>&lt;</button>
            <button className="px-2.5 py-1 bg-amber-500 border border-amber-500 text-white rounded font-bold">1</button>
            <button className="px-2 py-1 bg-white border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50" disabled>&gt;</button>
          </div>
        </div>
      </div>

      {/* 수동 LOT 등록 모달 */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Barcode size={16} className="text-amber-500" />
                <span>현장 수동 LOT 발행 및 선등록</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {errorMsg && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">LOT 번호</label>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={formLot}
                    onChange={(e) => setFormLot(e.target.value)}
                    placeholder="LOTXXXXXX-XX"
                    className="flex-grow bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-amber-500 focus:bg-white transition-all font-mono"
                  />
                  <button 
                    type="button"
                    onClick={generateAutoLot}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold py-1 px-3 rounded-lg transition-all"
                  >
                    번호 생성
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">해당 제품명</label>
                <select
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                >
                  <option value="프리미엄 컵라면 (매운맛)">프리미엄 컵라면 (매운맛)</option>
                  <option value="즉석 햅쌀밥 (210g)">즉석 햅쌀밥 (210g)</option>
                  <option value="매콤달콤 즉석 떡볶이">매콤달콤 즉석 떡볶이</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">생산 라인</label>
                  <select
                    value={formLine}
                    onChange={(e) => setFormLine(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                  >
                    <option value="LINE 01">LINE 01</option>
                    <option value="LINE 02">LINE 02</option>
                    <option value="LINE 03">LINE 03</option>
                    <option value="LINE 04">LINE 04</option>
                    <option value="LINE 05">LINE 05</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">생산수량 (ea)</label>
                  <input 
                    type="number"
                    value={formQty}
                    onChange={(e) => setFormQty(e.target.value)}
                    placeholder="10000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-amber-500 focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">품질 판정</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input 
                      type="radio" 
                      name="formStatus" 
                      value="OK" 
                      checked={formStatus === 'OK'} 
                      onChange={() => setFormStatus('OK')}
                      className="text-amber-500 focus:ring-amber-500"
                    />
                    <span>합격 (OK)</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input 
                      type="radio" 
                      name="formStatus" 
                      value="FAIL" 
                      checked={formStatus === 'FAIL'} 
                      onChange={() => setFormStatus('FAIL')}
                      className="text-amber-500 focus:ring-amber-500"
                    />
                    <span className="text-rose-600 font-bold">불합격 (FAIL)</span>
                  </label>
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button 
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs py-2.5 rounded-lg transition-all"
                >
                  전산망 등록 완료
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs py-2.5 rounded-lg transition-all"
                >
                  닫기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
