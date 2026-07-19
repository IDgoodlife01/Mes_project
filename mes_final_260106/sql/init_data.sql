CREATE SCHEMA IF NOT EXISTS mes_hm_db;
USE mes_hm_db;

-- 개발 중 초기화용 (운영 환경에서는 실행하지 말 것)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE production_log;
TRUNCATE TABLE work_order;
TRUNCATE TABLE bom;
TRUNCATE TABLE material;
SET FOREIGN_KEY_CHECKS = 1;

-- 자재 마스터
INSERT INTO material (id, code, name, current_stock) VALUES
(1, 'MAT-SCREW', '티타늄 나사', 100),
(2, 'MAT-PCB', '제어 회로 기판', 40),
(3, 'MAT-CASE', '강화 플라스틱 케이스', 40);

-- BOM (제품 1개 생산에 필요한 자재 소요량)
INSERT INTO bom (product_code, material_id, required_qty) VALUES
('EV-RELAY-001', 1, 4),
('EV-RELAY-001', 2, 1),
('EV-RELAY-001', 3, 1);
