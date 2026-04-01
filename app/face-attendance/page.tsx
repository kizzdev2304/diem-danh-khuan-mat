'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import * as faceapi from 'face-api.js';
import {
  getMediaStream,
  setVideoSource,
  stopMediaStream,
  isSafari,
  isIOS,
  getSimplifiedConstraints,
  getCameraErrorMessage,
} from '@/lib/browser-compat';
import { AppLayout } from '@/components/layout/AppLayout';
import { Header } from '@/components/layout/Header';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Select } from '@/components/ui/Select';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/Tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/Table';
import { StatsCard } from '@/components/dashboard';

interface Class {
  id: string;
  name: string;
  code: string;
}

export default function FaceAttendance() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);
  const [message, setMessage] = useState('');
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarted, setCameraStarted] = useState(false); // Track if user has started camera
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');

  // Role detection states
  const [userRole, setUserRole] = useState<'user' | 'instructor' | 'admin'>('user');
  const [currentUserId, setCurrentUserId] = useState('');
  const [currentUserName, setCurrentUserName] = useState('');
  const [activeTab, setActiveTab] = useState<'individual' | 'bulk'>('individual');

  // Bulk mode states
  const [bulkStats, setBulkStats] = useState({
    totalStudents: 0,
    attended: 0,
    absent: 0,
  });
  const [recentAttendance, setRecentAttendance] = useState<Array<{
    id: string;
    userId: string;
    userName: string;
    studentId: string;
    timestamp: string;
  }>>([]);

  useEffect(() => {
    const token = Cookies.get('userToken');
    if (!token) {
      router.push('/login');
      return;
    }
    setIsAuthenticated(true);
    fetchUserData();
    fetchClasses();
  }, [router]);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/user/profile', {
        credentials: 'include',
      });
      const data = await response.json();

      if (data.success && data.user) {
        setUserRole(data.user.role || 'user');
        setCurrentUserId(data.user.id);
        setCurrentUserName(data.user.name);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await fetch('/api/user/classes', {
        credentials: 'include',
      });
      const data = await response.json();

      if (data.success) {
        setClasses(data.classes);
        // Tự động chọn lớp đầu tiên nếu có
        if (data.classes.length > 0) {
          setSelectedClassId(data.classes[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchClassStats = async (classId: string) => {
    if (!classId || activeTab !== 'bulk') return;

    try {
      const response = await fetch(`/api/instructor/classes/${classId}/students`, {
        credentials: 'include',
      });
      const data = await response.json();

      if (data.success) {
        const totalStudents = data.students?.length || 0;
        setBulkStats({
          totalStudents,
          attended: 0,
          absent: totalStudents,
        });
      }
    } catch (error) {
      console.error('Error fetching class stats:', error);
    }
  };

  // Fetch class stats when selectedClassId or activeTab changes
  useEffect(() => {
    if (activeTab === 'bulk' && selectedClassId) {
      fetchClassStats(selectedClassId);
      setRecentAttendance([]); // Clear previous session data
    }
  }, [selectedClassId, activeTab]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const loadModels = async () => {
      try {
        setMessage('Đang tải mô hình nhận diện...');
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
        setIsLoading(false);
        setMessage('Đang yêu cầu quyền truy cập camera...');
      } catch (error) {
        console.error('Error loading models:', error);
        setMessage(`Lỗi khi tải mô hình nhận diện: ${error instanceof Error ? error.message : 'Unknown error'}. Vui lòng tải lại trang hoặc chạy lệnh: npm run download-models`);
        setIsLoading(false);
      }
    };

    loadModels();
  }, [isAuthenticated]);

  // Function to start camera (called by user interaction)
  const startCamera = async () => {
    if (!modelsLoaded || !isAuthenticated || cameraStarted) return;
    
    setCameraStarted(true);
    setMessage('Đang yêu cầu quyền truy cập camera...');

    let isMounted = true;

    const startVideo = async () => {
      try {
        // Check if camera is available first (if supported)
        if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            if (videoDevices.length === 0) {
              if (isMounted) {
                setMessage('Không tìm thấy camera. Vui lòng kiểm tra:\n1. Camera đã được kết nối với máy tính\n2. Camera không bị lỗi\n3. Camera không đang được sử dụng bởi ứng dụng khác\n4. Thử đóng các ứng dụng khác đang dùng camera');
                setCameraActive(false);
              }
              return;
            }
          } catch (err) {
            // If enumerateDevices fails, continue anyway (might need permission first)
            console.warn('Could not enumerate devices:', err);
          }
        }

        // Check browser support first
        if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
          if (isMounted) {
            const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
            const isIPAddress = currentUrl.match(/^https?:\/\/(\d{1,3}\.){3}\d{1,3}/);
            let msg = 'Trình duyệt không hỗ trợ truy cập camera. Vui lòng sử dụng Chrome, Firefox, Edge, hoặc Safari 11+.';
            if (isIPAddress) {
              msg += '\n\n⚠️ QUAN TRỌNG: Bạn đang truy cập qua IP address.';
              msg += '\nCamera chỉ hoạt động trên HTTPS hoặc localhost.';
              msg += '\n\nGiải pháp:';
              msg += '\n1. Trên máy tính: Truy cập http://localhost:3000';
              msg += '\n2. Trên mobile: Kết nối cùng mạng WiFi và truy cập http://localhost:3000';
              msg += '\n   (Nếu không được, thử http://127.0.0.1:3000)';
            }
            setMessage(msg);
            setCameraActive(false);
          }
          return;
        }

        // Request camera permission immediately when page loads
        const safari = isSafari();
        const ios = isIOS();
        const constraints = getSimplifiedConstraints(safari, ios);

        // Show permission request message immediately
        if (isMounted) {
          setMessage('Đang yêu cầu quyền truy cập camera. Vui lòng cho phép quyền camera khi được hỏi...');
        }

        // Request camera immediately - this will trigger browser permission popup
        const stream = await getMediaStream(constraints);

        if (!isMounted) {
          stopMediaStream(stream);
          return;
        }

        if (videoRef.current) {
          const video = videoRef.current;
          
          // Set video source
          setVideoSource(video, stream);
          
          // Wait for video to start playing
          const handleLoadedMetadata = () => {
            if (isMounted) {
              video.play().catch((err) => {
                console.error('Error playing video:', err);
              });
            }
          };
          
          const handlePlaying = () => {
            if (isMounted) {
              setCameraActive(true);
              setMessage(''); // Clear permission request message once camera is active
            }
          };
          
          const handleCanPlay = () => {
            if (isMounted) {
              setCameraActive(true);
              setMessage('');
            }
          };
          
          video.addEventListener('loadedmetadata', handleLoadedMetadata);
          video.addEventListener('playing', handlePlaying);
          video.addEventListener('canplay', handleCanPlay);
          
          // Force play
          video.play().catch((err) => {
            console.error('Error playing video:', err);
          });
          
          // Also check if video is already ready
          if (video.readyState >= 2) {
            if (isMounted) {
              setCameraActive(true);
              setMessage('');
            }
          }
          
          // Fallback: set active after a delay and check stream
          setTimeout(() => {
            if (isMounted && videoRef.current?.srcObject) {
              const currentStream = videoRef.current.srcObject as MediaStream;
              if (currentStream && currentStream.getVideoTracks().length > 0) {
                const track = currentStream.getVideoTracks()[0];
                if (track.readyState === 'live') {
                  setCameraActive(true);
                  setMessage((prev) => {
                    if (prev.includes('yêu cầu') || prev.includes('Đang yêu cầu')) {
                      return '';
                    }
                    return prev;
                  });
                  // Ensure video is playing
                  if (videoRef.current && videoRef.current.paused) {
                    videoRef.current.play().catch(console.error);
                  }
                }
              }
            }
          }, 2000);
          
          // Additional check after 3 seconds
          setTimeout(() => {
            if (isMounted && videoRef.current) {
              const video = videoRef.current;
              if (video.srcObject) {
                const stream = video.srcObject as MediaStream;
                const tracks = stream.getVideoTracks();
                if (tracks.length > 0 && tracks[0].readyState === 'live') {
                  setCameraActive(true);
                  if (!video.paused) {
                    setMessage('');
                  } else {
                    // Try to play again
                    video.play().catch(console.error);
                  }
                }
              }
            }
          }, 3000);
        }
      } catch (error: any) {
        if (isMounted) {
          console.error('Error accessing camera:', error);
          setMessage(getCameraErrorMessage(error));
          setCameraActive(false);
        }
      }
    };

    startVideo();
  };

  // Cleanup when component unmounts or camera is stopped
  useEffect(() => {
    return () => {
      if (videoRef.current?.srcObject) {
        stopMediaStream(videoRef.current.srcObject as MediaStream);
        setCameraActive(false);
      }
    };
  }, []);

  const detectFace = async () => {
    if (!videoRef.current || !canvasRef.current || !modelsLoaded) return;

    setIsDetecting(true);
    setMessage('Đang nhận diện khuôn mặt...');

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const displaySize = { width: video.videoWidth, height: video.videoHeight };

      faceapi.matchDimensions(canvas, displaySize);

      const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        const resizedDetection = faceapi.resizeResults(detection, displaySize);
        faceapi.draw.drawDetections(canvas, resizedDetection);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetection);

        // Kiểm tra đã chọn lớp chưa
        if (!selectedClassId) {
          setMessage('Vui lòng chọn lớp học trước khi điểm danh');
          return;
        }

        // Capture ảnh từ video để lưu vào attendance record
        // Vẽ lại video lên canvas để capture (không có detection box)
        let faceImageData = null;
        if (canvasRef.current && video) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) {
            // Vẽ video lên canvas (mirror để đúng hướng)
            ctx.save();
            ctx.scale(-1, 1);
            ctx.drawImage(video, -canvasRef.current.width, 0, canvasRef.current.width, canvasRef.current.height);
            ctx.restore();
            // Capture ảnh
            faceImageData = canvasRef.current.toDataURL("image/jpeg", 0.8);
          }
        }

        // Send descriptor và faceImage to API
        const descriptor = Array.from(detection.descriptor);

        // Choose endpoint based on active tab
        const endpoint = activeTab === 'bulk'
          ? '/api/instructor/face-attendance'
          : '/api/face-attendance';

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({
            descriptor,
            classId: selectedClassId,
            faceImage: faceImageData
          }),
        });

        const data = await response.json();
        if (data.success) {
          setMessage(`Điểm danh thành công! Chào mừng ${data.userName}`);

          // Update bulk mode stats if in bulk tab
          if (activeTab === 'bulk') {
            setRecentAttendance(prev => [{
              id: Date.now().toString(),
              userId: data.userId || '',
              userName: data.userName,
              studentId: data.studentId || '',
              timestamp: new Date().toLocaleTimeString('vi-VN'),
            }, ...prev].slice(0, 10));

            setBulkStats(prev => ({
              ...prev,
              attended: prev.attended + 1,
              absent: prev.totalStudents - (prev.attended + 1),
            }));
          }

          setTimeout(() => setMessage(''), 3000);
        } else {
          setMessage(data.message || 'Không nhận diện được. Vui lòng thử lại.');
        }
      } else {
        setMessage('Không phát hiện khuôn mặt. Vui lòng đảm bảo khuôn mặt trong khung hình.');
      }
    } catch (error) {
      console.error('Error detecting face:', error);
      setMessage('Lỗi khi nhận diện. Vui lòng thử lại.');
    } finally {
      setIsDetecting(false);
    }
  };

  if (!isAuthenticated || !userRole) {
    return (
      <AppLayout role="user">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Đang tải...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout role={userRole}>
      <div className="space-y-6">
        <Header
          title="Điểm danh bằng khuôn mặt"
          subtitle={userRole === 'user'
            ? 'Điểm danh cá nhân bằng nhận diện khuôn mặt'
            : 'Quản lý điểm danh bằng nhận diện khuôn mặt'
          }
        />

        {message && (
          <Alert
            type={message.includes('thành công') ? 'success' : 'error'}
            message={message}
            dismissible
            onClose={() => setMessage('')}
          />
        )}

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'individual' | 'bulk')}>
          <TabsList>
            <TabsTrigger value="individual">
              <span className="mr-2">👤</span>
              Điểm danh cá nhân
            </TabsTrigger>

            {(userRole === 'instructor' || userRole === 'admin') && (
              <TabsTrigger value="bulk">
                <span className="mr-2">👥</span>
                Điểm danh toàn lớp
              </TabsTrigger>
            )}
          </TabsList>

          {/* Individual Tab */}
          <TabsContent value="individual">
            <div className="space-y-6">
              {/* Class Selection */}
              <Card>
                <div className="p-6">
                  <Select
                    label="Chọn lớp học"
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    required
                    options={[
                      { value: '', label: '-- Chọn lớp học --' },
                      ...classes.map((cls) => ({
                        value: cls.id,
                        label: `${cls.name} (${cls.code})`
                      }))
                    ]}
                    helperText={classes.length === 0
                      ? 'Bạn chưa tham gia lớp học nào. Vui lòng tham gia lớp học trước khi điểm danh.'
                      : undefined
                    }
                  />
                </div>
              </Card>

              {/* Video Feed Card */}
              {isLoading && (
                <Card>
                  <div className="p-6 text-center">
                    <p className="text-slate-600 dark:text-slate-400">Đang tải mô hình nhận diện...</p>
                  </div>
                </Card>
              )}

              {!isLoading && (
                <>
                  <Card padding="lg">
                    <CardHeader>
                      <CardTitle>Camera nhận diện</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="relative inline-block w-full">
                        <video
                          ref={videoRef}
                          autoPlay
                          muted
                          playsInline
                          className="w-full max-w-[640px] rounded-lg transform scale-x-[-1] bg-black min-h-[360px] object-cover mx-auto"
                          onLoadedMetadata={(e) => {
                            const video = e.currentTarget;
                            video.play().catch((err) => console.error('Error playing video:', err));
                          }}
                          onPlaying={() => {
                            setCameraActive(true);
                            setMessage('');
                          }}
                          onCanPlay={() => {
                            setCameraActive(true);
                            setMessage('');
                          }}
                        />

                        {(!cameraActive || !cameraStarted) && !message.includes('thành công') && (
                          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-center z-10 bg-black/70 p-5 rounded-lg max-w-[300px]">
                            <div className="text-5xl mb-2.5">📷</div>
                            <p className="text-base m-0 font-semibold">
                              {!cameraStarted
                                ? 'Nhấn nút "Bắt đầu camera" để bắt đầu'
                                : message.includes('yêu cầu') || message.includes('Đang yêu cầu')
                                ? 'Đang yêu cầu quyền camera...'
                                : message.includes('camera')
                                ? 'Vui lòng cho phép quyền camera'
                                : 'Đang tải camera...'}
                            </p>
                            {cameraStarted && (message.includes('yêu cầu') || message.includes('Đang yêu cầu')) && (
                              <p className="text-sm mt-2.5 opacity-90">
                                Vui lòng click &quot;Cho phép&quot; trong popup của trình duyệt
                              </p>
                            )}
                          </div>
                        )}

                        <canvas
                          ref={canvasRef}
                          className="absolute top-0 left-0 transform scale-x-[-1] pointer-events-none"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Camera Controls */}
                  <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                    {!cameraStarted && modelsLoaded && (
                      <Button
                        onClick={startCamera}
                        variant="primary"
                        size="lg"
                        fullWidth
                        className="max-w-[640px]"
                        leftIcon={<span className="text-xl">📷</span>}
                      >
                        Bắt đầu camera
                      </Button>
                    )}

                    {cameraStarted && message && message.includes('camera') && !cameraActive && (
                      <Button
                        onClick={() => {
                          setCameraStarted(false);
                          setMessage('');
                          setCameraActive(false);
                          if (videoRef.current?.srcObject) {
                            stopMediaStream(videoRef.current.srcObject as MediaStream);
                          }
                        }}
                        variant="secondary"
                        size="md"
                      >
                        Thử lại camera
                      </Button>
                    )}

                    {cameraActive && (
                      <Button
                        onClick={detectFace}
                        disabled={isDetecting || !modelsLoaded || !cameraActive}
                        variant="success"
                        size="lg"
                        fullWidth
                        className="max-w-[640px]"
                        isLoading={isDetecting}
                      >
                        {isDetecting ? 'Đang nhận diện...' : 'Điểm danh'}
                      </Button>
                    )}
                  </div>
                </>
              )}
            </div>
          </TabsContent>

          {/* Bulk Tab */}
          {(userRole === 'instructor' || userRole === 'admin') && (
            <TabsContent value="bulk">
              <div className="space-y-6">
                {/* Class Selection */}
                <Card>
                  <div className="p-6">
                    <Select
                      label="Chọn lớp học"
                      value={selectedClassId}
                      onChange={(e) => setSelectedClassId(e.target.value)}
                      required
                      options={[
                        { value: '', label: '-- Chọn lớp học --' },
                        ...classes.map((cls) => ({
                          value: cls.id,
                          label: `${cls.name} (${cls.code})`
                        }))
                      ]}
                    />
                  </div>
                </Card>

                {/* Stats Cards */}
                {selectedClassId && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <StatsCard
                      title="Tổng sinh viên"
                      value={bulkStats.totalStudents}
                      color="primary"
                      icon={
                        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      }
                    />
                    <StatsCard
                      title="Đã điểm danh"
                      value={bulkStats.attended}
                      color="success"
                      icon={
                        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      }
                    />
                    <StatsCard
                      title="Vắng mặt"
                      value={bulkStats.absent}
                      color="danger"
                      icon={
                        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      }
                    />
                  </div>
                )}

                {/* Camera and Controls - Same as Individual */}
                {selectedClassId && !isLoading && (
                  <>
                    <Card padding="lg">
                      <CardHeader>
                        <CardTitle>Camera nhận diện</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="relative inline-block w-full">
                          <video
                            ref={videoRef}
                            autoPlay
                            muted
                            playsInline
                            className="w-full max-w-[640px] rounded-lg transform scale-x-[-1] bg-black min-h-[360px] object-cover mx-auto"
                            onLoadedMetadata={(e) => {
                              const video = e.currentTarget;
                              video.play().catch((err) => console.error('Error playing video:', err));
                            }}
                            onPlaying={() => {
                              setCameraActive(true);
                              setMessage('');
                            }}
                            onCanPlay={() => {
                              setCameraActive(true);
                              setMessage('');
                            }}
                          />

                          {(!cameraActive || !cameraStarted) && !message.includes('thành công') && (
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-center z-10 bg-black/70 p-5 rounded-lg max-w-[300px]">
                              <div className="text-5xl mb-2.5">📷</div>
                              <p className="text-base m-0 font-semibold">
                                {!cameraStarted
                                  ? 'Nhấn nút "Bắt đầu camera" để bắt đầu'
                                  : message.includes('yêu cầu') || message.includes('Đang yêu cầu')
                                  ? 'Đang yêu cầu quyền camera...'
                                  : message.includes('camera')
                                  ? 'Vui lòng cho phép quyền camera'
                                  : 'Đang tải camera...'}
                              </p>
                              {cameraStarted && (message.includes('yêu cầu') || message.includes('Đang yêu cầu')) && (
                                <p className="text-sm mt-2.5 opacity-90">
                                  Vui lòng click &quot;Cho phép&quot; trong popup của trình duyệt
                                </p>
                              )}
                            </div>
                          )}

                          <canvas
                            ref={canvasRef}
                            className="absolute top-0 left-0 transform scale-x-[-1] pointer-events-none"
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* Camera Controls */}
                    <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                      {!cameraStarted && modelsLoaded && (
                        <Button
                          onClick={startCamera}
                          variant="primary"
                          size="lg"
                          fullWidth
                          className="max-w-[640px]"
                          leftIcon={<span className="text-xl">📷</span>}
                        >
                          Bắt đầu camera
                        </Button>
                      )}

                      {cameraStarted && message && message.includes('camera') && !cameraActive && (
                        <Button
                          onClick={() => {
                            setCameraStarted(false);
                            setMessage('');
                            setCameraActive(false);
                            if (videoRef.current?.srcObject) {
                              stopMediaStream(videoRef.current.srcObject as MediaStream);
                            }
                          }}
                          variant="secondary"
                          size="md"
                        >
                          Thử lại camera
                        </Button>
                      )}

                      {cameraActive && (
                        <Button
                          onClick={detectFace}
                          disabled={isDetecting || !modelsLoaded || !cameraActive}
                          variant="success"
                          size="lg"
                          fullWidth
                          className="max-w-[640px]"
                          isLoading={isDetecting}
                        >
                          {isDetecting ? 'Đang nhận diện...' : 'Điểm danh'}
                        </Button>
                      )}
                    </div>
                  </>
                )}

                {/* Recent Attendance Table */}
                {recentAttendance.length > 0 && (
                  <Card>
                    <div className="p-6">
                      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
                        Sinh viên đã điểm danh (Phiên hiện tại)
                      </h3>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>STT</TableHead>
                            <TableHead>Tên sinh viên</TableHead>
                            <TableHead>Mã sinh viên</TableHead>
                            <TableHead>Thời gian</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {recentAttendance.map((record, index) => (
                            <TableRow key={record.id}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell className="font-medium">{record.userName}</TableCell>
                              <TableCell>{record.studentId || 'N/A'}</TableCell>
                              <TableCell>{record.timestamp}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </Card>
                )}
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </AppLayout>
  );
}

