import React, { useState, useEffect } from 'react';
import DashboardView from './components/DashboardView';
import ProductionView from './components/ProductionView';
import WorkOrderView from './components/WorkOrderView';
import LotView from './components/LotView';
import MaterialStockView from './components/MaterialStockView';
import QualityView from './components/QualityView';
import FacilityView from './components/FacilityView';
import ShipmentView from './components/ShipmentView';
import ReportView from './components/ReportView';
import BasicInfoView from './components/BasicInfoView';
import LoginScreen from './components/LoginScreen';
import { MesApi } from './api/MesApi';
import rammuraLogo from './rammura_logo.jpg';
import {
  LayoutDashboard,
  Play,
  ClipboardList,
  Barcode,
  Layers,
  ShieldCheck,
  Wrench,
  Truck,
  TrendingUp,
  Settings,
  Bell,
  ChevronDown,
  LogOut,
  Menu
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', name: '대시보드', icon: LayoutDashboard },
  { id: 'production', name: '생산 관리', icon: Play },
  { id: 'workOrders', name: '작업 지시', icon: ClipboardList },
  { id: 'lot', name: 'LOT 관리', icon: Barcode },
  { id: 'materials', name: '자재 관리', icon: Layers },
  { id: 'quality', name: '품질 관리', icon: ShieldCheck },
  { id: 'facility', name: '설비 관리', icon: Wrench },
  { id: 'shipment', name: '출하 관리', icon: Truck },
  { id: 'reports', name: '리포트', icon: TrendingUp },
  { id: 'basic', name: '기준 정보', icon: Settings }
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [profileOpen, setProfileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [materials, setMaterials] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [metrics, setMetrics] = useState({
    totalStock: 0,
    pendingInbound: 0,
    pendingOutbound: 0,
    activeVehicles: 0,
    occupancyRate: 0
  });
  const [logs, setLogs] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('mes_session');
    if (stored) {
      try {
        setCurrentUser(JSON.parse(stored));
      } catch (e) {
        localStorage.removeItem('mes_session');
      }
    }
    setIsInitialLoading(false);
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('mes_session', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('mes_session');
  };

  const syncMesData = async () => {
    if (!currentUser) return;
    try {
      const [mats, orders, rpt, recentLogs] = await Promise.all([
        MesApi.getMaterials(),
        MesApi.getWorkOrders(),
        MesApi.getProductionReport(),
        MesApi.getRecentLogs()
      ]);

      setMaterials(mats || []);
      setWorkOrders(orders || []);

      setMetrics({
        totalStock: rpt.totalProductionQty || 0,
        pendingInbound: rpt.pendingOrdersCount || 0,
        pendingOutbound: rpt.completedOrdersCount || 0,
        activeVehicles: rpt.shortageOrdersCount || 0,
        occupancyRate: rpt.overallProgressRate || 0
      });

      setLogs(recentLogs || []);
    } catch (e) {
      console.error('MES 가동 네트워크 전산 싱크 도중 일시적 끊김 발생:', e);
    }
  };

  useEffect(() => {
    if (currentUser) {
      syncMesData();
      const poll = setInterval(syncMesData, 3500);
      return () => clearInterval(poll);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const handleTriggerAction = async (action) => {
    try {
      await MesApi.triggerSystemAction(action);
      await syncMesData();
    } catch (e) {
      console.error('개발 모드 명령 하달 실패:', e);
    }
  };

  if (isInitialLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-mono text-xs">
        <div className="flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-slate-300 border-t-orange-500 rounded-full animate-spin" />
          <span>시스템 초기화 중...</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  const activeItem = NAV_ITEMS.find((item) => item.id === activeTab);

  return (
    <div id="mes-root" className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased flex">

      {/* 모바일 오버레이 */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 좌측 사이드바 */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-56 shrink-0 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="h-16 flex items-center gap-2 px-5 border-b border-slate-100">
          <img src={rammuraLogo} alt="Ramura" className="h-7 w-7 object-contain" referrerPolicy="no-referrer" />
          <span className="text-base font-extrabold text-slate-900 tracking-tight">Ramura</span>
        </div>

        <nav className="flex-1 py-3 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon size={15} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100">
          <div className="flex items-center gap-2 px-2 py-2">
            <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-[11px] font-bold text-slate-700 shrink-0">
              {currentUser.fullName.slice(0, 1)}
            </div>
            <span className="text-xs font-semibold text-slate-700 truncate">{currentUser.fullName}</span>
          </div>
        </div>
      </aside>

      {/* 메인 영역 */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* 상단 헤더 */}
        <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 -ml-1 rounded-lg hover:bg-slate-50 text-slate-600"
            >
              <Menu size={18} />
            </button>
            <h1 className="text-sm md:text-base font-extrabold text-slate-900">{activeItem?.name}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-slate-50 text-slate-500">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-500" />
            </button>

            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-lg hover:bg-slate-50"
              >
                <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-700">
                  {currentUser.fullName.slice(0, 1)}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-slate-700">{currentUser.fullName}</span>
                <ChevronDown size={13} className="text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-1 w-40 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-20">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <LogOut size={13} />
                    <span>로그아웃</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* 탭 컨텐츠 */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              currentUser={currentUser}
              metrics={metrics}
              logs={logs}
              onTriggerAction={handleTriggerAction}
            />
          )}
          {activeTab === 'production' && <ProductionView workOrders={workOrders} />}
          {activeTab === 'workOrders' && (
            <WorkOrderView
              currentUser={currentUser}
              workOrders={workOrders}
              materials={materials}
              onRefresh={syncMesData}
            />
          )}
          {activeTab === 'lot' && <LotView />}
          {activeTab === 'materials' && (
            <MaterialStockView
              currentUser={currentUser}
              materials={materials}
              onRefresh={syncMesData}
            />
          )}
          {activeTab === 'quality' && <QualityView />}
          {activeTab === 'facility' && <FacilityView />}
          {activeTab === 'shipment' && <ShipmentView />}
          {activeTab === 'reports' && <ReportView />}
          {activeTab === 'basic' && <BasicInfoView />}
        </main>
      </div>
    </div>
  );
}