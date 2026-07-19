#include <stdio.h>
#include <string.h>

typedef struct {
    long id;
    char productCode[20];
    int targetQty;
    int currentQty;
    char status[20];
} WorkOrder;

typedef struct {
    long orderId;
    char machineId[20];
    char serialNo[20];
    char result[10];
    char defectCode[20];
} ProductionReport;

void checkStatus(WorkOrder* order, ProductionReport* report) {
    if (strcmp(report->result, "OK") == 0) {
        order->currentQty++;
        printf("[%s] 생산 성공 (%d/%d) - 설비: %s, 시리얼: %s\n",
               order->productCode, order->currentQty, order->targetQty,
               report->machineId, report->serialNo);
    } else if (strcmp(report->result, "NG") == 0) {
        printf("[%s] 불량 발생 - 설비: %s, 불량코드: %s\n",
               order->productCode, report->machineId, report->defectCode);
    } else {
        printf("[%s] 알 수 없는 결과값: %s\n", order->productCode, report->result);
    }

    if (order->currentQty >= order->targetQty) {
        strcpy(order->status, "COMPLETED");
        printf("[%s] 목표 수량 달성 -> 작업지시 완료 처리\n", order->productCode);
    }
}

int main(void) {
    WorkOrder order;
    order.id = 1;
    strcpy(order.productCode, "EV-RELAY-001");
    order.targetQty = 3;
    order.currentQty = 0;
    strcpy(order.status, "IN_PROGRESS");

    ProductionReport reports[4];
    reports[0] = (ProductionReport){1, "LINE-01-M01", "SN-0001", "OK", ""};
    reports[1] = (ProductionReport){1, "LINE-01-M01", "SN-0002", "NG", "DEFECT-CRACK"};
    reports[2] = (ProductionReport){1, "LINE-01-M01", "SN-0003", "OK", ""};
    reports[3] = (ProductionReport){1, "LINE-01-M01", "SN-0004", "OK", ""};

    int n = sizeof(reports) / sizeof(reports[0]);
    for (int i = 0; i < n; i++) {
        checkStatus(&order, &reports[i]);
    }

    printf("\n최종 작업지시 상태: %s (%d/%d)\n",
           order.status, order.currentQty, order.targetQty);

    return 0;
}