import React from "react";
import { NavLink, Outlet } from "react-router-dom";

function MesLayout() {
  const linkStyle = ({ isActive }) => ({
    padding: "10px 16px",
    textDecoration: "none",
    color: isActive ? "#fff" : "#333",
    backgroundColor: isActive ? "#2563eb" : "transparent",
    borderRadius: "6px",
    fontWeight: 500,
  });

  return (
    <div style={{ fontFamily: "sans-serif" }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "12px 20px",
          borderBottom: "1px solid #e5e7eb",
          backgroundColor: "#f9fafb",
        }}
      >
        <h2 style={{ margin: 0, marginRight: "24px" }}>MES</h2>
        <NavLink to="/" style={linkStyle} end>
          대시보드
        </NavLink>
        <NavLink to="/order" style={linkStyle}>
          작업지시
        </NavLink>
        <NavLink to="/material" style={linkStyle}>
          자재
        </NavLink>
      </header>

      <main style={{ padding: "20px" }}>
        <Outlet />
      </main>
    </div>
  );
}

export default MesLayout;
