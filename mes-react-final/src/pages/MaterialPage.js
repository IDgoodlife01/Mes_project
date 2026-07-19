import React, { useEffect, useState } from "react";
import MesApi from "../api/MesApi";

function MaterialPage() {
  const [materials, setMaterials] = useState([]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await MesApi.getMaterials();
      setMaterials(res.data);
    } catch (err) {
      setError("자재 재고를 불러오지 못했습니다.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInbound = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setSubmitting(true);
    try {
      await MesApi.inboundMaterial(formData);
      setFile(null);
      await fetchMaterials();
    } catch (err) {
      setError("자재 입고 처리에 실패했습니다.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>자재 관리</h1>

      <form
        onSubmit={handleInbound}
        style={{ display: "flex", gap: "8px", marginBottom: "20px" }}
      >
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button type="submit" disabled={submitting} style={btnStyle}>
          {submitting ? "처리 중..." : "자재 입고"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {loading ? (
        <p>불러오는 중...</p>
      ) : (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th style={thStyle}>자재명</th>
              <th style={thStyle}>재고 수량</th>
            </tr>
          </thead>
          <tbody>
            {materials.length === 0 ? (
              <tr>
                <td style={tdStyle} colSpan={2}>
                  등록된 자재가 없습니다.
                </td>
              </tr>
            ) : (
              materials.map((mat, idx) => (
                <tr key={mat.id ?? idx}>
                  <td style={tdStyle}>{mat.name ?? mat.materialName ?? "-"}</td>
                  <td style={tdStyle}>{mat.quantity ?? mat.stock ?? "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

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

export default MaterialPage;
