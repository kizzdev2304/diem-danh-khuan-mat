"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import { QRCodeSVG } from "qrcode.react";

export default function AddUser() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    studentId: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    const token = Cookies.get("adminToken");
    if (!token) {
      router.push("/admin/login");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setQrCode(data.qrCode);
        setFormData({ name: "", email: "", studentId: "" });
      } else {
        setError(data.message || "Lỗi khi thêm người dùng");
      }
    } catch (error) {
      setError("Lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="nav">
        <Link href="/admin/dashboard">← Quay lại Dashboard</Link>
      </div>

      <div className="card">
        <h1 style={{ fontSize: "28px", marginBottom: "20px" }}>
          Thêm người dùng mới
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

        {success && qrCode && (
          <div
            style={{
              padding: "20px",
              marginBottom: "20px",
              borderRadius: "8px",
              background: "#d4edda",
              color: "#155724",
              textAlign: "center",
            }}
          >
            <p
              style={{
                marginBottom: "15px",
                fontSize: "18px",
                fontWeight: "bold",
              }}
            >
              Thêm người dùng thành công!
            </p>
            <p style={{ marginBottom: "15px" }}>QR Code của người dùng:</p>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: "15px",
              }}
            >
              <QRCodeSVG value={qrCode} size={200} />
            </div>
            <p style={{ fontSize: "14px", wordBreak: "break-all" }}>{qrCode}</p>
            <button
              onClick={() => {
                setSuccess(false);
                setQrCode("");
              }}
              className="btn btn-primary"
              style={{ marginTop: "15px" }}
            >
              Thêm người dùng khác
            </button>
          </div>
        )}

        {!success && (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "600",
                }}
              >
                Tên người dùng *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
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
                Email *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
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
                Mã sinh viên
              </label>
              <input
                type="text"
                value={formData.studentId}
                onChange={(e) =>
                  setFormData({ ...formData, studentId: e.target.value })
                }
                className="input"
              />
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? "Đang thêm..." : "Thêm người dùng"}
              </button>
              <Link href="/admin/dashboard" className="btn btn-secondary">
                Hủy
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
