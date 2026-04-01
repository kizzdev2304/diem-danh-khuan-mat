"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import * as faceapi from "face-api.js";
import {
  getMediaStream,
  setVideoSource,
  stopMediaStream,
  isSafari,
  isIOS,
  getSimplifiedConstraints,
  getCameraErrorMessage,
} from "@/lib/browser-compat";
import { formatDate } from "@/lib/utils";
import { AppLayout } from "@/components/layout";
import { Header } from "@/components/layout/Header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { PageLoader } from "@/components/ui/Loading";
import { Modal } from "@/components/ui/Modal";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  studentId?: string;
  status: string;
  role: string;
  hasFaceRegistered: boolean;
  faceImage?: string;
  createdAt: string;
}

export default function UserProfile() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarted, setCameraStarted] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [faceRegistered, setFaceRegistered] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);

  useEffect(() => {
    const token = Cookies.get("userToken");
    if (!token) {
      router.push("/login");
      return;
    }
    setIsAuthenticated(true);
    fetchProfile();
  }, [router]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const loadModels = async () => {
      try {
        console.log("📦 Loading face-api models...");
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        console.log("✅ Models loaded successfully!");
        setModelsLoaded(true);
      } catch (error) {
        console.error("❌ Error loading models:", error);
        setMessage(
          "Lỗi khi tải mô hình nhận diện. Vui lòng tải lại trang hoặc chạy lệnh: npm run download-models"
        );
        setMessageType("error");
      }
    };

    loadModels();
  }, [isAuthenticated]);

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/user/profile");
      const data = await response.json();

      if (data.success) {
        setProfile(data.user);
        const hasRegistered = data.user.hasFaceRegistered;

        if (data.user.faceImage) {
          setCapturedImage(data.user.faceImage);
          setFaceRegistered(true);
        } else {
          setFaceRegistered(hasRegistered);
        }
      } else {
        console.error("Error fetching profile:", data.message);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    if (!modelsLoaded) {
      setMessage("Models chưa load xong. Vui lòng đợi...");
      setMessageType("error");
      return;
    }

    if (cameraStarted) {
      console.log("⏸️ Camera already starting, ignoring click");
      return;
    }

    console.log("🚀 START CAMERA FUNCTION CALLED");
    setCameraStarted(true);
    setMessage("Đang yêu cầu quyền truy cập camera...");
    setMessageType("info");

    try {
      console.log("🎥 Requesting camera access...");
      const safari = isSafari();
      const ios = isIOS();
      console.log("📱 Browser:", { safari, ios });

      const constraints = getSimplifiedConstraints(safari, ios);
      console.log("⚙️ Constraints:", JSON.stringify(constraints));

      // Request camera permission
      const stream = await getMediaStream(constraints);
      console.log("✅ Got media stream:", stream);
      console.log("📹 Video tracks:", stream.getVideoTracks().length);

      if (!videoRef.current) {
        console.error("❌ Video ref is null!");
        throw new Error("Video element not found");
      }

      const video = videoRef.current;
      console.log("📺 Setting video source...");

      // Set stream to video
      setVideoSource(video, stream);

      // Wait for video to be ready
      video.onloadedmetadata = () => {
        console.log("📊 Video metadata loaded");
        video.play()
          .then(() => {
            console.log("▶️ Video playing!");
            setCameraActive(true);
            setCameraStarted(false);
            setMessage("");
          })
          .catch((playErr) => {
            console.error("❌ Video play error:", playErr);
            setMessage("Lỗi phát video: " + playErr.message);
            setMessageType("error");
            setCameraStarted(false);
            stopMediaStream(stream);
          });
      };

      // Fallback timeout
      setTimeout(() => {
        if (!cameraActive && videoRef.current?.srcObject) {
          console.log("⏰ Timeout: forcing camera active");
          const currentStream = videoRef.current.srcObject as MediaStream;
          if (currentStream.getVideoTracks()[0]?.readyState === "live") {
            setCameraActive(true);
            setCameraStarted(false);
            setMessage("");
          }
        }
      }, 3000);

    } catch (error: any) {
      console.error("❌ Camera error:", error);
      console.error("Error name:", error?.name);
      console.error("Error message:", error?.message);
      console.error("Error stack:", error?.stack);

      const errorMsg = getCameraErrorMessage(error);
      setMessage(errorMsg);
      setMessageType("error");
      setCameraActive(false);
      setCameraStarted(false);
    }
  };

  const registerFace = async () => {
    if (!videoRef.current || !modelsLoaded || !cameraActive) return;

    setRegistering(true);
    setMessage("Đang đăng ký khuôn mặt...");
    setMessageType("info");

    try {
      const video = videoRef.current;
      const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        if (videoRef.current && canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          const ctx = canvas.getContext("2d");

          if (ctx) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.save();
            ctx.scale(-1, 1);
            ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
            ctx.restore();

            const imageData = canvas.toDataURL("image/jpeg", 0.95);
            setCapturedImage(imageData);
          }
        }

        const descriptor = Array.from(detection.descriptor);

        const token = Cookies.get("userToken");
        const response = await fetch("/api/user/register-face", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            descriptor: descriptor,
            faceImage: capturedImage
          }),
        });

        const data = await response.json();

        if (data.success) {
          setMessage("Đăng ký khuôn mặt thành công!");
          setMessageType("success");
          setFaceRegistered(true);

          if (videoRef.current?.srcObject) {
            stopMediaStream(videoRef.current.srcObject as MediaStream);
          }
          setCameraActive(false);
          setCameraStarted(false);
        } else {
          setMessage(data.message || "Lỗi khi đăng ký khuôn mặt.");
          setMessageType("error");
        }
      } else {
        setMessage(
          "Không phát hiện khuôn mặt. Vui lòng đảm bảo khuôn mặt trong khung hình."
        );
        setMessageType("error");
      }
    } catch (error) {
      console.error("Error registering face:", error);
      setMessage("Lỗi khi đăng ký khuôn mặt. Vui lòng thử lại.");
      setMessageType("error");
    } finally {
      setRegistering(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return { variant: "success" as const, label: "Đã phê duyệt" };
      case "pending":
        return { variant: "warning" as const, label: "Chờ phê duyệt" };
      case "rejected":
        return { variant: "danger" as const, label: "Đã từ chối" };
      default:
        return { variant: "default" as const, label: status };
    }
  };

  if (!isAuthenticated || loading) {
    return <PageLoader />;
  }

  if (!profile) {
    return (
      <AppLayout role="user">
        <Alert type="error" message="Không thể tải thông tin hồ sơ" />
      </AppLayout>
    );
  }

  const statusBadge = getStatusBadge(profile.status);

  return (
    <AppLayout role="user">
      <div className="space-y-6">
        {/* Page Header */}
        <Header
          title="Hồ sơ cá nhân"
          subtitle="Quản lý thông tin tài khoản và đăng ký khuôn mặt"
        />

        {/* Account Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Thông tin tài khoản</CardTitle>
                <CardDescription>
                  Xem thông tin cá nhân và trạng thái tài khoản của bạn
                </CardDescription>
              </div>
              <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400">
                <svg
                  className="w-10 h-10"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Họ và tên
                </label>
                <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {profile.name}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Email
                </label>
                <div className="text-base text-slate-900 dark:text-slate-100">
                  {profile.email}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Mã sinh viên
                </label>
                <div className="text-base text-slate-900 dark:text-slate-100">
                  {profile.studentId || (
                    <span className="text-slate-500 dark:text-slate-400 italic">
                      Chưa có
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Trạng thái
                </label>
                <div>
                  <Badge variant={statusBadge.variant} size="md">
                    {statusBadge.label}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Ngày đăng ký
                </label>
                <div className="text-base text-slate-900 dark:text-slate-100">
                  {formatDate(profile.createdAt)}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Vai trò
                </label>
                <div>
                  <Badge variant="primary" size="md">
                    Sinh viên
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Face Registration */}
        <Card>
          <CardHeader>
            <CardTitle>Đăng ký khuôn mặt</CardTitle>
            <CardDescription>
              Đăng ký khuôn mặt để sử dụng tính năng điểm danh bằng nhận diện khuôn mặt
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Status Alert */}
            <Alert
              type={faceRegistered ? "success" : "warning"}
              dismissible={false}
              message={
                faceRegistered
                  ? "✅ Bạn đã đăng ký khuôn mặt. Bạn có thể đăng ký lại để cập nhật."
                  : "⚠️ Bạn chưa đăng ký khuôn mặt. Vui lòng đăng ký để sử dụng tính năng điểm danh bằng khuôn mặt."
              }
            />

            {/* View Registered Image Button */}
            {faceRegistered && (capturedImage || profile.faceImage) && (
              <Button
                variant="secondary"
                onClick={() => setShowImageModal(true)}
                leftIcon={
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                }
              >
                Xem ảnh đã đăng ký
              </Button>
            )}

            {/* Message */}
            {message && (
              <Alert type={messageType} dismissible onClose={() => setMessage("")} message={message} />
            )}

            {/* Camera Section */}
            {!cameraActive && (
              <div className="space-y-3">
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700">
                  <div className="flex flex-col items-center justify-center space-y-3 py-8">
                    <div className="flex items-center justify-center w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-700">
                      <svg
                        className="w-8 h-8 text-slate-500 dark:text-slate-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Camera chưa được bật
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Nhấn nút bên dưới để bắt đầu đăng ký khuôn mặt
                      </p>
                    </div>
                  </div>
                </div>
                <Button
                  variant="primary"
                  onClick={startCamera}
                  disabled={!modelsLoaded || cameraStarted}
                  isLoading={!modelsLoaded || cameraStarted}
                  fullWidth
                  leftIcon={
                    !modelsLoaded || cameraStarted ? undefined : (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                    )
                  }
                >
                  {!modelsLoaded
                    ? "Đang tải mô hình..."
                    : cameraStarted
                    ? "Đang khởi động camera..."
                    : "Bật camera"}
                </Button>
              </div>
            )}

            {/* Video Stream - Always rendered but hidden when not active */}
            <div className="space-y-4">
              <div className={`relative bg-black rounded-lg overflow-hidden aspect-video max-w-2xl mx-auto ${!cameraActive ? 'hidden' : ''}`}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform scale-x-[-1]"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute top-0 left-0 transform scale-x-[-1] pointer-events-none"
                />

                {/* Overlay guide */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-64 h-80 border-4 border-white border-opacity-50 rounded-lg"></div>
                </div>
              </div>

              {/* Camera control buttons - Only show when camera is active */}
              {cameraActive && (
                <div className="flex gap-3">
                  <Button
                    variant="success"
                    onClick={registerFace}
                    disabled={registering || !cameraActive}
                    isLoading={registering}
                    fullWidth
                    leftIcon={
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    }
                  >
                    {registering ? "Đang đăng ký..." : "Đăng ký khuôn mặt"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (videoRef.current?.srcObject) {
                        stopMediaStream(videoRef.current.srcObject as MediaStream);
                      }
                      setCameraActive(false);
                      setCameraStarted(false);
                      setMessage("");
                    }}
                  >
                    Hủy
                  </Button>
                </div>
              )}

              {/* Instructions */}
              {cameraActive && (
                <Alert type="info" dismissible={false} message='💡 Hướng dẫn: Đặt khuôn mặt vào trong khung hình và nhấn nút "Đăng ký khuôn mặt"' />
              )}
            </div>
          </CardContent>
        </Card>

        {/* Image Preview Modal */}
        {showImageModal && (capturedImage || profile.faceImage) && (
          <Modal
            isOpen={showImageModal}
            onClose={() => setShowImageModal(false)}
            title="Ảnh khuôn mặt đã đăng ký"
            size="lg"
          >
            <div className="space-y-4">
              <div className="relative bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden">
                <img
                  src={capturedImage || profile.faceImage}
                  alt="Registered face"
                  className="w-full h-auto max-h-96 object-contain mx-auto"
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setShowImageModal(false)}
                >
                  Đóng
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </AppLayout>
  );
}
