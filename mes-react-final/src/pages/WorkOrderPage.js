import React, { useEffect, useState } from "react";
import MesApi from "../api/MesApi";

function WorkOrderPage() {
  const [orders, setOrders] = useState([]);
  const [productCode, setProductCode] = useState("");
  const [targetQty, setTargetQty] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await MesApi.getOrders();
      setOrders(res.data);
    } catch (err) {
      setError("작업지시 목록을 불러오지 못했습니다.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productCode || !targetQty) return;

    setSubmitting(true);
    try {
      await MesApi.createOrder(productCode, targetQty);
      setProductCode("");
      setTargetQty("");
      await fetchOrders();
    } catch (err) {
      setError("작업지시 생성에 실패했습니다.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>작업지시</h1>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", gap: "8px", marginBottom: "20px" }}
      >
        <input
          type="text"
          placeholder="제품 코드"
          value={productCode}
          onChange={(e) => setProductCode(e.target.value)}
          style={inputStyle}
        />
        <input
          type="number"
          placeholder="목표 수량"
          value={targetQty}
          onChange={(e) => setTargetQty(e.target.value)}
          style={inputStyle}
        />
        <button type="submit" disabled={submitting} style={btnStyle}>
          {submitting ? "생성 중..." : "작업지시 생성"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {loading ? (
        <p>불러오는 중...</p>
      ) : (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th style={thStyle}>제품 코드</th>
              <th style={thStyle}>목표 수량</th>
              <th style={thStyle}>상태</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td style={tdStyle} colSpan={3}>
                  등록된 작업지시가 없습니다.
                </td>
              </tr>
            ) : (
              orders.map((order, idx) => (
                <tr key={order.id ?? idx}>
                  <td style={tdStyle}>{order.productCode}</td>
                  <td style={tdStyle}>{order.targetQty}</td>
                  <td style={tdStyle}>{order.status ?? "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

const inputStyle = {
  padding: "8px",
  border: "1px solid #ccc",
  borderRadius: "4px",
};

const btnStyle = {
  padding: "8px 16px",
  border: "none",
  borderRadius: "4px",
  backgroundColor: "#2563eb",
  color: "#fff",
  cursor: "pointer",
};

const thStyle = {
  textAlign: "left",
  borderBottom: "1px solid #ddd",
  padding: "8px",
};

const tdStyle = {
  borderBottom: "1px solid #eee",
  padding: "8px",
};

export default WorkOrderPage;
