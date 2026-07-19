import axios from 'axios';

// API 인스턴스 설정
const api = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const MesApi = {
  // 자재 현황 조회
  getMaterials: async () => {
    const response = await api.get('/api/mes/materials');
    return response.data;
  },

  // 4. 자재 수동 입하 등록
  inboundMaterial: async (materialCode, qty) => {
    const response = await api.post('/api/mes/materials/inbound', { materialCode, qty: Number(qty) });
    return response.data;
  },

  // 5. 작업지시 목록 조회
  getWorkOrders: async () => {
    const response = await api.get('/api/mes/work-orders');
    return response.data;
  },

  // 6. 신규 작업지시 발행
  createWorkOrder: async (productCode, targetQty) => {
    const response = await api.post('/api/mes/work-orders', { productCode, targetQty: Number(targetQty) });
    return response.data;
  },

  // 7. 대시보드 생산 현황 통계 리포트 조회
  getProductionReport: async () => {
    const response = await api.get('/api/mes/production-report');
    return response.data;
  },

  // 8. 실시간 공장 감사 로그 조회
  getRecentLogs: async () => {
    const response = await api.get('/api/mes/logs');
    return response.data;
  },

  // 9. 백도어 제어 테스트 액션 트리거
  triggerSystemAction: async (action) => {
    const response = await api.post('/api/mes/system/trigger', { action });
    return response.data;
  },

  // --- LOT 관리 ---
  getLots: async () => {
    const response = await api.get('/api/mes/lots');
    return response.data;
  },
  createLot: async (lotData) => {
    const response = await api.post('/api/mes/lots', lotData);
    return response.data;
  },

  // --- 품질 관리 ---
  getInspections: async () => {
    const response = await api.get('/api/mes/quality/inspections');
    return response.data;
  },
  createInspection: async (inspectData) => {
    const response = await api.post('/api/mes/quality/inspections', inspectData);
    return response.data;
  },
  getQualityStandards: async () => {
    const response = await api.get('/api/mes/quality/standards');
    return response.data;
  },
  createQualityStandard: async (stdData) => {
    const response = await api.post('/api/mes/quality/standards', stdData);
    return response.data;
  },
  getDefects: async () => {
    const response = await api.get('/api/mes/quality/defects');
    return response.data;
  },
  createDefect: async (defectData) => {
    const response = await api.post('/api/mes/quality/defects', defectData);
    return response.data;
  },

  // --- 설비 관리 ---
  getFacilityStatuses: async () => {
    const response = await api.get('/api/mes/facility/status');
    return response.data;
  },
  toggleFacilityStatus: async (name) => {
    const response = await api.post('/api/mes/facility/status/toggle', { name });
    return response.data;
  },
  getMaintenancePlans: async () => {
    const response = await api.get('/api/mes/facility/maintenances');
    return response.data;
  },
  createMaintenancePlan: async (planData) => {
    const response = await api.post('/api/mes/facility/maintenances', planData);
    return response.data;
  },
  completeMaintenancePlan: async (id) => {
    const response = await api.post(`/api/mes/facility/maintenances/${id}/complete`);
    return response.data;
  },
  getFacilityHistory: async () => {
    const response = await api.get('/api/mes/facility/history');
    return response.data;
  },
  createFacilityHistory: async (historyData) => {
    const response = await api.post('/api/mes/facility/history', historyData);
    return response.data;
  },

  // --- 출하 관리 ---
  getShipments: async () => {
    const response = await api.get('/api/mes/shipments');
    return response.data;
  },
  createShipment: async (shipmentData) => {
    const response = await api.post('/api/mes/shipments', shipmentData);
    return response.data;
  },

  // --- 기준 마스터 ---
  getBasicProducts: async () => {
    const response = await api.get('/api/mes/basic/products');
    return response.data;
  },
  createBasicProduct: async (productData) => {
    const response = await api.post('/api/mes/basic/products', productData);
    return response.data;
  },
  deleteBasicProduct: async (code) => {
    const response = await api.delete(`/api/mes/basic/products/${code}`);
    return response.data;
  },
  getBasicLines: async () => {
    const response = await api.get('/api/mes/basic/lines');
    return response.data;
  },
  createBasicLine: async (lineData) => {
    const response = await api.post('/api/mes/basic/lines', lineData);
    return response.data;
  },
  getBasicHygiene: async () => {
    const response = await api.get('/api/mes/basic/hygiene');
    return response.data;
  },
  createBasicHygiene: async (hygieneData) => {
    const response = await api.post('/api/mes/basic/hygiene', hygieneData);
    return response.data;
  },

  // --- 생산 실적 ---
  getProductionRecords: async () => {
    const response = await api.get('/api/mes/production/records');
    return response.data;
  },

  // --- 리포트 집계 ---
  getReportsSummary: async () => {
    const response = await api.get('/api/mes/reports/summary');
    return response.data;
  },
};
