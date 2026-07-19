import React, { useEffect, useState } from "react";
import MesApi from "../api/MesApi";

function DashboardPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await MesApi.getRecentLogs();
      setLogs(res.data);
    } catch (err) {
      setError("최근 생산 로그를 불러오지 못했습니다.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>대시보드</h1>
      <p>최근 생산 로그</p>

      {loading && <p>불러오는 중...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th style={thStyle}>시간</th>
              <th style={thStyle}>내용</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td style={tdStyle} colSpan={2}>
                  표시할 로그가 없습니다.
                </td>
              </tr>
            ) : (
              logs.map((log, idx) => (
                <tr key={idx}>
                  <td style={tdStyle}>{log.timestamp ?? log.time ?? "-"}</td>
                  <td style={tdStyle}>{JSON.stringify(log)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

const thStyle = {
  textAlign: "left",
  borderBottom: "1px solid #ddd",
  padding: "8px",
};

const tdStyle = {
  borderBottom: "1px solid #eee",
  padding: "8px",
};

export default DashboardPage;
