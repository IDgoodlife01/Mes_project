import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, RotateCcw, Activity, CheckCircle2, Clock } from 'lucide-react';
import { MesApi } from '../api/MesApi';

export default function ProductionView() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [line, setLine] = useState('ALL');
  const [product, setProduct] = useState('ALL');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const data = await MesApi.getProductionRecords();
      setRecords(data || []);
    } catch (e) {
      console.error('생산 실적 로드 오류:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleSearch = () => {
    fetchRecords();
  };

  const handleReset = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setLine('ALL');
    setProduct('ALL');
    fetchRecords();
  };

  const filteredRecords = records.filter(item => {
    if (line !== 'ALL' && item.line !== line) return false;
    if (product !== 'ALL' && !item.product.includes(product)) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* 검색 필터 바 */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">기간</label>
            <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-all" 
            />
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
          <div className="flex gap-2">
            <button 
              onClick={handleSearch}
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
      </div>

      {/* 생산 리스트 메인 테이블 */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-bold text-slate-900">생산 실적 목록</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">선택한 기간 및 필터 기준 생산 라인별 정밀 가동 통계</p>
          </div>
          <span className="text-[11px] font-mono text-slate-400">검색결과: {filteredRecords.length} 건</span>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400 font-mono">생산 전산 통계 분석 중...</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">일자</th>
                  <th className="py-3 px-4">라인</th>
                  <th className="py-3 px-4">제품명</th>
                  <th className="py-3 px-4 text-right">지시수량</th>
                  <th className="py-3 px-4 text-right">생산수량</th>
                  <th className="py-3 px-4 text-right">불량수량</th>
                  <th className="py-3 px-4 text-right">불량률</th>
                  <th className="py-3 px-4 text-right">가동률</th>
                  <th className="py-3 px-4 text-center">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400 text-xs">검색에 부합하는 생산 가동 실적이 존재하지 않습니다.</td>
                  </tr>
                ) : (
                  filteredRecords.map((item, idx) => {
                    let statusBadge = '';
                    if (item.status === 'RUNNING') statusBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                    if (item.status === 'COMPLETED') statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                    if (item.status === 'WAITING') statusBadge = 'bg-slate-50 text-slate-600 border-slate-200';

                    const statusText = item.status === 'RUNNING' ? '진행중' : item.status === 'COMPLETED' ? '완료' : '대기';

                    return (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                        <td className="py-3.5 px-4 font-mono text-slate-500">{item.date}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">{item.line}</td>
                        <td className="py-3.5 px-4 font-medium text-slate-800">{item.product}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-medium">{item.target.toLocaleString()}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">{item.current.toLocaleString()}</td>
                        <td className="py-3.5 px-4 text-right font-mono text-rose-600">{item.defect.toLocaleString()}</td>
                        <td className="py-3.5 px-4 text-right font-mono text-rose-500 font-medium">{item.defectRate}</td>
                        <td className="py-3.5 px-4 text-right font-mono text-emerald-600 font-semibold">{item.rate}</td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-md border ${statusBadge}`}>
                            {statusText}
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

        {/* 하단 페이지네이션 아웃라인 */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
          <span>1-{filteredRecords.length} / {filteredRecords.length}개 결과 표시</span>
          <div className="flex items-center gap-1.5 font-mono">
            <button className="px-2 py-1 bg-white border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50" disabled>&lt;</button>
            <button className="px-2.5 py-1 bg-amber-500 border border-amber-500 text-white rounded font-bold">1</button>
            <button className="px-2 py-1 bg-white border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50" disabled>&gt;</button>
          </div>
        </div>
      </div>
    </div>
  );
}
