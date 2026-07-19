using System;
using System.Threading.Tasks;

public class MachineSimulator
{
    private readonly ApiService _apiService;
    private readonly TcpClientService _tcpService;
    private WorkOrderDto? _currentWorkOrder;

    public MachineSimulator(ApiService apiService, TcpClientService tcpService)
    {
        _apiService = apiService;
        _tcpService = tcpService;
    }

    public async Task RunAsync()
    {
        Console.WriteLine("수집기 가동 시작....");

        await ConnectToDeviceAsync();
        _ = Task.Run(async () => await ReceiveDeviceDataLoop());

        while (true)
        {
            WorkOrderDto? workOrder = null;
            try
            {
                workOrder = await _apiService.PollWorkOrderAsync();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[Poll Error] {ex.Message}");
                await Task.Delay(AppConfig.PollingIntervalMs);
                continue;
            }

            if (workOrder != null)
            {
                _currentWorkOrder = workOrder;
                Console.WriteLine($"작업 수주 : {workOrder.ProductCode} / 진행:{workOrder.CurrentQty}/{workOrder.TargetQty} / 상태:{workOrder.Status}");
                await SendWorkOrderToDevice(workOrder);
            }
            else
            {
                Console.WriteLine("[-] 현재 할당된 작업이 없습니다.");
            }

            await Task.Delay(AppConfig.PollingIntervalMs);
        }
    }

    private async Task ConnectToDeviceAsync()
    {
        while (!_tcpService.IsConnected)
        {
            try
            {
                await _tcpService.ConnectAsync("127.0.0.1", 5006);
                Console.WriteLine("L1 장비 연결 성공");
            }
            catch
            {
                Console.WriteLine("L1 연결 실패. 재시도 중....");
                await Task.Delay(3000);
            }
        }
    }

    private async Task ReceiveDeviceDataLoop()
    {
        while (true)
        {
            if (!_tcpService.IsConnected)
            {
                await ConnectToDeviceAsync();
                continue;
            }

            byte[] packet = await _tcpService.ReadPacketAsync(7);
            if (packet == null || packet[0] != 0x02) continue;

            byte msgType = packet[1];
            int val = BitConverter.ToInt32(packet, 2);

            if (msgType == 0x10) await HandleTemperature(val);
            else if (msgType == 0x20) await HandleProductionResult(val);
        }
    }

    private Task HandleTemperature(int temp)
    {
        if (temp >= 80)
        {
            Console.ForegroundColor = ConsoleColor.Red;
            Console.WriteLine($"[과열 경고] {temp}도");
            Console.ResetColor();
        }
        return Task.CompletedTask;
    }

    private async Task HandleProductionResult(int result)
    {
        if (_currentWorkOrder == null)
        {
            Console.WriteLine("[WARN] 현재 작업 지시가 없어 생산 결과를 처리할 수 없습니다.");
            return;
        }

        string serialNo =
            $"{_currentWorkOrder.ProductCode}-" +
            $"{DateTime.Now:yyyyMMdd}-" +
            $"{Guid.NewGuid().ToString().Substring(0, 8).ToUpper()}";

        var report = new ProductionReportDto
        {
            OrderId = _currentWorkOrder.Id,
            MachineId = AppConfig.MachineId,
            Result = (result == 1) ? "OK" : "NG",
            SerialNo = serialNo
        };

        string status = await _apiService.ReportProductionAsync(report);

        if (status == "SHORTAGE")
        {
            Console.BackgroundColor = ConsoleColor.Red;
            Console.ForegroundColor = ConsoleColor.White;
            Console.WriteLine(" [ALARM] 자재 재고가 부족합니다! ");
            Console.ResetColor();
        }
        else
        {
            Console.WriteLine($"생산 보고 : {report.Result} ({status})");
        }
    }

    private async Task SendWorkOrderToDevice(WorkOrderDto order)
    {
        if (!_tcpService.IsConnected) return;

        byte[] packet = new byte[7];
        packet[0] = 0x02;
        packet[1] = 0x20;
        Array.Copy(BitConverter.GetBytes(order.TargetQty), 0, packet, 2, 4);
        packet[6] = 0x03;
        await _tcpService.SendAsync(packet);

        Console.ForegroundColor = ConsoleColor.Yellow;
        Console.WriteLine($"[CMD] 설비에 작업 지시 전달 -> 목표 수량: {order.TargetQty}");
        Console.ResetColor();
    }
}
