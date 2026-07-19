using System;
using System.Net.Http;
using System.Net.Http.Json;
using System.Threading.Tasks;

public class ApiService
{
    private readonly HttpClient _httpClient;

    public ApiService()
    {
        _httpClient = new HttpClient
        {
            BaseAddress = new Uri(AppConfig.BaseUrl)
        };
    }

    // 작업 지시 폴링
    public async Task<WorkOrderDto?> PollWorkOrderAsync()
    {
        try
        {
            var url = $"api/mes/machine/poll?machineId={Uri.EscapeDataString(AppConfig.MachineId)}";
            var response = await _httpClient.GetAsync(url);

            if (response.StatusCode == System.Net.HttpStatusCode.OK)
            {
                return await response.Content.ReadFromJsonAsync<WorkOrderDto>();
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[Error] API 통신 실패: {ex.Message}");
        }
        return null;
    }

    // 생산 실적 보고
    public async Task<string> ReportProductionAsync(ProductionReportDto report)
    {
        try
        {
            var response = await _httpClient.PostAsJsonAsync("api/mes/machine/report", report);

            if (response.IsSuccessStatusCode)
            {
                return "OK";
            }

            string errorContent = await response.Content.ReadAsStringAsync();
            return errorContent.Contains("SHORTAGE") ? "SHORTAGE" : "SERVER_ERROR";
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[Error] 실적 보고 실패: {ex.Message}");
            return "NETWORK_ERROR";
        }
    }
}
