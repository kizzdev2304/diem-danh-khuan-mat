"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        Cookies.set("adminToken", data.token, { expires: 7 });
        router.push("/admin/dashboard");
      } else {
        setError(data.message || "Đăng nhập thất bại");
      }
    } catch (error) {
      setError("Lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div style={{ maxWidth: "400px", margin: "100px auto" }}>
        <div className="card">
          <h1
            style={{
              fontSize: "28px",
              marginBottom: "20px",
              textAlign: "center",
            }}
          >
            Đăng nhập Admin
          </h1>

          {error && (
            <div
              style={{
                padding: "12px",
                marginBottom: "20px",
                borderRadius: "8px",
                background: "#f8d7da",
                color: "#721c24",
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "600",
                }}
              >
                Tên đăng nhập
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input"
                required
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "600",
                }}
              >
                Mật khẩu
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: "100%" }}
            >
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>

          <div style={{ marginTop: "20px", textAlign: "center" }}>
            <Link href="/" style={{ color: "#667eea" }}>
              ← Về trang chủ
            </Link>
          </div>

          <div
            style={{
              marginTop: "20px",
              padding: "12px",
              background: "#f8f9fa",
              borderRadius: "8px",
              fontSize: "14px",
            }}
          >
            <strong>Thông tin đăng nhập mặc định:</strong>
            <br />
            Tên đăng nhập: <code>admin</code>
            <br />
            Mật khẩu: <code>admin123</code>
          </div>
        </div>
      </div>
    </div>
  );
}
