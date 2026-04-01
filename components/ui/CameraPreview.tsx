'use client';

import React, { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import {
  getMediaStream,
  setVideoSource,
  stopMediaStream,
  isSafari,
  isIOS,
  getSimplifiedConstraints,
  getCameraErrorMessage,
} from '@/lib/browser-compat';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export interface CameraPreviewRef {
  videoElement: HTMLVideoElement | null;
  canvasElement: HTMLCanvasElement | null;
  isCameraActive: boolean;
}

interface CameraPreviewProps {
  title?: string;
  onCameraReady?: () => void;
  onCameraError?: (message: string) => void;
}

const CameraPreview = forwardRef<CameraPreviewRef, CameraPreviewProps>(
  ({ title = 'Camera nhận diện', onCameraReady, onCameraError }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraStarted, setCameraStarted] = useState(false);
    const [message, setMessage] = useState('');

    useImperativeHandle(ref, () => ({
      get videoElement() { return videoRef.current; },
      get canvasElement() { return canvasRef.current; },
      get isCameraActive() { return cameraActive; },
    }));

    // Cleanup on unmount
    useEffect(() => {
      return () => {
        if (videoRef.current?.srcObject) {
          stopMediaStream(videoRef.current.srcObject as MediaStream);
        }
      };
    }, []);

    const startCamera = useCallback(async () => {
      if (cameraStarted) return;
      setCameraStarted(true);
      setMessage('Đang yêu cầu quyền truy cập camera...');

      try {
        // Check browser support
        if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
          const errorMsg = 'Trình duyệt không hỗ trợ truy cập camera. Vui lòng sử dụng Chrome, Firefox, Edge, hoặc Safari 11+.';
          setMessage(errorMsg);
          onCameraError?.(errorMsg);
          return;
        }

        // Check available cameras
        if (navigator.mediaDevices.enumerateDevices) {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(d => d.kind === 'videoinput');
            if (videoDevices.length === 0) {
              const errorMsg = 'Không tìm thấy camera. Vui lòng kiểm tra camera.';
              setMessage(errorMsg);
              setCameraActive(false);
              onCameraError?.(errorMsg);
              return;
            }
          } catch { /* Continue anyway */ }
        }

        const safari = isSafari();
        const ios = isIOS();
        const constraints = getSimplifiedConstraints(safari, ios);
        const stream = await getMediaStream(constraints);

        if (videoRef.current) {
          setVideoSource(videoRef.current, stream);

          const handleReady = () => {
            setCameraActive(true);
            setMessage('');
            onCameraReady?.();
          };

          videoRef.current.addEventListener('playing', handleReady);
          videoRef.current.addEventListener('canplay', handleReady);
          videoRef.current.play().catch(console.error);

          // Fallback check
          setTimeout(() => {
            if (videoRef.current?.srcObject) {
              const currentStream = videoRef.current.srcObject as MediaStream;
              const tracks = currentStream.getVideoTracks();
              if (tracks.length > 0 && tracks[0].readyState === 'live') {
                setCameraActive(true);
                setMessage('');
                onCameraReady?.();
                if (videoRef.current.paused) {
                  videoRef.current.play().catch(console.error);
                }
              }
            }
          }, 2000);
        }
      } catch (error: any) {
        console.error('Error accessing camera:', error);
        const errorMsg = getCameraErrorMessage(error);
        setMessage(errorMsg);
        setCameraActive(false);
        onCameraError?.(errorMsg);
      }
    }, [cameraStarted, onCameraReady, onCameraError]);

    const retryCamera = useCallback(() => {
      if (videoRef.current?.srcObject) {
        stopMediaStream(videoRef.current.srcObject as MediaStream);
      }
      setCameraStarted(false);
      setCameraActive(false);
      setMessage('');
    }, []);

    return (
      <div className="space-y-4">
        <Card padding="lg">
          <CardHeader>
            <CardTitle>{title}</CardTitle>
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
                  e.currentTarget.play().catch(console.error);
                }}
                onPlaying={() => { setCameraActive(true); setMessage(''); }}
                onCanPlay={() => { setCameraActive(true); setMessage(''); }}
              />

              {(!cameraActive || !cameraStarted) && (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-center z-10 bg-black/70 p-5 rounded-lg max-w-[300px]">
                  <div className="text-5xl mb-2.5">📷</div>
                  <p className="text-base m-0 font-semibold">
                    {!cameraStarted
                      ? 'Nhấn nút "Bắt đầu camera" để bắt đầu'
                      : message.includes('yêu cầu')
                      ? 'Đang yêu cầu quyền camera...'
                      : 'Đang tải camera...'}
                  </p>
                  {cameraStarted && message.includes('yêu cầu') && (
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
          {!cameraStarted && (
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

          {cameraStarted && message && !cameraActive && (
            <Button onClick={retryCamera} variant="secondary" size="md">
              Thử lại camera
            </Button>
          )}
        </div>

        {/* Camera error message */}
        {message && !message.includes('yêu cầu') && cameraStarted && (
          <p className="text-sm text-red-600 dark:text-red-400 text-center">{message}</p>
        )}
      </div>
    );
  }
);

CameraPreview.displayName = 'CameraPreview';

export { CameraPreview };
