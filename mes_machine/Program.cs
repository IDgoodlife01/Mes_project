// 장비에 대한 동작 구현 (L1 장비 시뮬레이터)
// TCP/IP 의 Server로 구현
using System;
using System.Net;
using System.Net.Sockets;
using System.Threading;

class Program
{
    static void Main()
    {
        TcpListener server = new TcpListener(IPAddress.Any, 5006);
        server.Start();
        Console.WriteLine("[L1 장비 가동] 수집기 접속 대기 중... (Port : 5006)");

        while (true)
        {
            using (TcpClient client = server.AcceptTcpClient())
            using (NetworkStream stream = client.GetStream())
            {
                Console.WriteLine($"수집기(L2)가 접속 되었습니다. Remote={client.Client.RemoteEndPoint}");
                RunDeviceLoop(client, stream);
            }
            Console.WriteLine("수집기 연결이 종료 되었습니다. 다시 대기 합니다.");
        }
    }

    static void RunDeviceLoop(TcpClient client, NetworkStream stream)
    {
        Random rand = new Random();
        int tick = 0;
        int targetQty = 0;
        int producedQty = 0;

        Thread recvThread = new Thread(() =>
        {
            try
            {
                while (client.Connected)
                {
                    if (!stream.DataAvailable)
                    {
                        Thread.Sleep(50);
                        continue;
                    }

                    byte[] cmd = ReadExact(stream, 7);
                    if (cmd == null) return;
                    if (cmd.Length != 7) continue;
                    if (cmd[0] != 0x02 || cmd[6] != 0x03) continue;

                    byte cmdType = cmd[1];
                    int val = BitConverter.ToInt32(cmd, 2);

                    if (cmdType == 0x20)
                    {
                        targetQty = val;
                        Console.ForegroundColor = ConsoleColor.Yellow;
                        Console.WriteLine($"[L2 -> L1] 작업지시 수신: 진행 {producedQty}/{targetQty}");
                        Console.ResetColor();
                    }
                    else
                    {
                        Console.WriteLine($"[L2 -> L1] 알 수 없는 명령: {cmdType:X2}, val={val}");
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[L1 recvThread] 수신 예외: {ex.Message}");
            }
        });

        recvThread.IsBackground = true;
        recvThread.Start();

        try
        {
            while (client.Connected)
            {
                tick++;
                byte msgType = 0x10;
                int value = rand.Next(20, 90);

                if (targetQty > 0 && producedQty < targetQty && tick % 5 == 0)
                {
                    msgType = 0x20;
                    value = (rand.NextDouble() > 0.1) ? 1 : 0;
                    producedQty++;
                    Console.ForegroundColor = ConsoleColor.Cyan;
                    Console.WriteLine($"[L1 생산] 진행 {producedQty}/{targetQty}  | 결과={(value == 1 ? "OK" : "NG")}");
                    Console.ResetColor();
                }

                byte[] packet = CreatePacket(msgType, value);
                stream.Write(packet, 0, packet.Length);
                Console.WriteLine($"[L1 -> L2] 송신: {msgType:X} | 값: {value}");

                Thread.Sleep(1000);
            }
        }
        catch
        {
            Console.WriteLine("연결이 끊어짐.");
        }
    }

    static byte[] CreatePacket(byte type, int val)
    {
        byte[] packet = new byte[7];
        packet[0] = 0x02;
        packet[1] = type;
        Array.Copy(BitConverter.GetBytes(val), 0, packet, 2, 4);
        packet[6] = 0x03;
        return packet;
    }

    static byte[] ReadExact(NetworkStream stream, int size)
    {
        byte[] buffer = new byte[size];
        int read = 0;
        while (read < size)
        {
            int r = stream.Read(buffer, read, size - read);
            if (r == 0) return null;
            read += r;
        }
        return buffer;
    }
}

// 참고: targetQty / producedQty 는 메인 스레드와 recvThread가 락 없이 공유한다.
// 현재 규모에서는 문제가 거의 없으나, 스레드 경합이 우려되는 환경으로 포팅할 경우
// lock(this) 블록이나 Interlocked 계열로 감싸는 것을 권장한다.
