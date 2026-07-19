using System;
using System.Net.Sockets;
using System.Threading.Tasks;

public class TcpClientService
{
    private TcpClient _client;
    private NetworkStream _stream;

    public bool IsConnected => _client != null && _client.Connected;

    public async Task ConnectAsync(string ip, int port)
    {
        _client = new TcpClient();
        await _client.ConnectAsync(ip, port);
        _stream = _client.GetStream();
    }

    public async Task SendAsync(byte[] data)
    {
        if (!IsConnected)
            throw new InvalidOperationException("TCP 연결이 되어 있지 않습니다.");

        await _stream.WriteAsync(data, 0, data.Length);
        await _stream.FlushAsync();
    }

    public async Task<byte[]> ReadPacketAsync(int size)
    {
        if (!IsConnected) return null;

        try
        {
            byte[] buffer = new byte[size];
            int totalRead = 0;

            while (totalRead < size)
            {
                int read = await _stream.ReadAsync(buffer, totalRead, size - totalRead);
                if (read == 0) return null;
                totalRead += read;
            }
            return buffer;
        }
        catch
        {
            return null;
        }
    }

    public void Disconnect()
    {
        _stream?.Close();
        _client?.Close();
    }
}
